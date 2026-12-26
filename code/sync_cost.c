#include <stdio.h>
#include <omp.h>
#define N 10000000

int main(void) {
    long s; double t;
    s = 0; t = omp_get_wtime();
    for (int i = 0; i < N; i++) { s += i & 1; __asm__ volatile("" : "+r"(s)); }
    printf("serial     sum=%ld  T=%.3f s\n", s, omp_get_wtime() - t);

    s = 0; t = omp_get_wtime();
    #pragma omp parallel for num_threads(4)
    for (int i = 0; i < N; i++) {
        #pragma omp critical
        s += i & 1;
    }
    printf("critical   sum=%ld  T=%.3f s\n", s, omp_get_wtime() - t);

    s = 0; t = omp_get_wtime();
    #pragma omp parallel for num_threads(4)
    for (int i = 0; i < N; i++) {
        #pragma omp atomic
        s += i & 1;
    }
    printf("atomic     sum=%ld  T=%.3f s\n", s, omp_get_wtime() - t);

    s = 0; t = omp_get_wtime();
    #pragma omp parallel for num_threads(4) reduction(+:s)
    for (int i = 0; i < N; i++) { s += i & 1; __asm__ volatile("" : "+r"(s)); }
    printf("reduction  sum=%ld  T=%.3f s\n", s, omp_get_wtime() - t);
    return 0;
}
