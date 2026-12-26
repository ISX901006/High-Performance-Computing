#include <stdio.h>
#include <omp.h>
#define N 12

int main(void) {
    omp_sched_t kinds[] = {omp_sched_static, omp_sched_static, omp_sched_static, omp_sched_dynamic, omp_sched_guided};
    int chunks[]        = {0, 1, 3, 1, 1};
    const char *names[] = {"static", "static,1", "static,3", "dynamic,1", "guided,1"};
    for (int k = 0; k < 5; k++) {
        int owner[N];
        omp_set_schedule(kinds[k], chunks[k]);
        #pragma omp parallel for num_threads(4) schedule(runtime)
        for (int i = 0; i < N; i++) {
            owner[i] = omp_get_thread_num();
            double t = omp_get_wtime();                  /* 三角形工作量：i 越大越久 */
            while (omp_get_wtime() - t < 0.0005 * (i + 1)) ;
        }
        printf("%-10s", names[k]);
        for (int i = 0; i < N; i++) printf(" %d", owner[i]);
        printf("\n");
    }
    return 0;
}
