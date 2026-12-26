#include <stdio.h>
#include <omp.h>

int main(void) {
    const long base = 50000000L;             /* 每個 thread 分到的工作量 */
    double t1 = 0.0;
    for (int p = 1; p <= 4; p *= 2) {
        long n = base * p;                   /* 問題大小跟著 p 放大 */
        double dx = 1.0 / n, sum = 0.0;
        double t0 = omp_get_wtime();
        #pragma omp parallel for num_threads(p) reduction(+:sum)
        for (long i = 0; i < n; i++) {
            double x = (i + 0.5) * dx;
            sum += 4.0 / (1.0 + x * x);
        }
        double t = omp_get_wtime() - t0;
        if (p == 1) t1 = t;
        printf("p=%d  n=%ld  pi=%.10f  T=%.4f s  E_weak=%.2f\n",
               p, n, sum * dx, t, t1 / t);
    }
    return 0;
}
