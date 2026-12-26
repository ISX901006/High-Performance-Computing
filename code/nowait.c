#include <stdio.h>
#include <omp.h>
static void busy(double ms) { double t = omp_get_wtime(); while (omp_get_wtime() - t < ms * 1e-3) ; }

int main(void) {
    for (int k = 0; k < 2; k++) {
        double t0 = omp_get_wtime();
        #pragma omp parallel num_threads(4)
        {
            if (k == 0) {
                #pragma omp for schedule(static, 1)
                for (int i = 0; i < 4; i++) busy(10 * (i + 1));     /* 10 20 30 40 ms */
            } else {
                #pragma omp for schedule(static, 1) nowait
                for (int i = 0; i < 4; i++) busy(10 * (i + 1));
            }
            #pragma omp for schedule(static, 1)
            for (int i = 0; i < 4; i++) busy(10 * (4 - i));         /* 40 30 20 10 ms */
        }
        printf("%-8s T=%.1f ms\n", k ? "nowait" : "default", (omp_get_wtime() - t0) * 1e3);
    }
    return 0;
}
