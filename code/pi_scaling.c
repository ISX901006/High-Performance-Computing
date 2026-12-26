#include <stdio.h>
#include <omp.h>

double pi_parallel(long n, int p) {
    double dx = 1.0 / n;
    double sum = 0.0;                    /* 一定要初始化 */
    #pragma omp parallel for num_threads(p) reduction(+:sum)
    for (long i = 0; i < n; i++) {
        double x = (i + 0.5) * dx;       /* 宣告在迴圈內，自動是 private */
        sum += 4.0 / (1.0 + x * x);
    }
    return sum * dx;
}

double best_time(long n, int p) {
    double best = 1e30;
    for (int r = 0; r < 5; r++) {
        double t0 = omp_get_wtime();
        volatile double pi = pi_parallel(n, p);
        double t = omp_get_wtime() - t0;
        (void)pi;
        if (t < best) best = t;
    }
    return best;
}

int main(void) {
    long n = 200000000L;
    int ps[] = {1, 2, 4};
    double t1 = best_time(n, 1);
    printf("pi = %.12f\n", pi_parallel(n, 4));
    for (int k = 0; k < 3; k++) {
        int p = ps[k];
        double tp = best_time(n, p);
        printf("p=%d  T=%.4f s  S=%.2f  E=%.2f\n", p, tp, t1 / tp, t1 / tp / p);
    }
    return 0;
}
