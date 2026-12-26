#include <stdio.h>
#include <omp.h>
#define ITER 20000000L

static long a[64] __attribute__((aligned(64)));   /* 一條 line 放 8 個 long */

static double run(int gap) {                      /* 兩個 thread 的變數相隔 gap 個 long */
    a[0] = a[gap] = 0;
    double t0 = omp_get_wtime();
    #pragma omp parallel num_threads(2)
    {
        long *mine = &a[omp_get_thread_num() * gap];
        for (long i = 0; i < ITER; i++) {
            #pragma omp atomic                    /* 每次更新都要先取得整條 line */
            (*mine)++;
        }
    }
    return omp_get_wtime() - t0;
}
int main(void) {
    for (int gap = 1; gap <= 16; gap *= 2) {
        double t = run(gap);
        printf("gap=%3d bytes  same line: %-3s  a=%ld b=%ld  T=%.3f s\n",
               gap * 8, gap < 8 ? "yes" : "no", a[0], a[gap], t);
    }
    return 0;
}
