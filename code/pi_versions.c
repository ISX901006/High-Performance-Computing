#include <stdio.h>
#include <omp.h>
#define P 4
#define PAD 8                                   /* 8 個 double = 64 bytes */
static const long n = 100000000L;

double serial(void) {
    double dx = 1.0 / n, sum = 0.0;
    for (long i = 0; i < n; i++) { double x = (i + 0.5) * dx; sum += 4.0 / (1.0 + x*x); }
    return sum * dx;
}
double naive(void) {                            /* 結果對，但 sum[] 擠在同一條 cache line */
    double dx = 1.0 / n, pi = 0.0;
    volatile double sum[P] = {0.0};             /* volatile：每次都真的寫回 cache */
    #pragma omp parallel num_threads(P)
    {
        int id = omp_get_thread_num();
        for (long i = id; i < n; i += P) { double x = (i + 0.5) * dx; sum[id] += 4.0 / (1.0 + x*x); }
    }
    for (int k = 0; k < P; k++) pi += sum[k];
    return pi * dx;
}
double padded(void) {                           /* 每個 thread 用自己的 cache line */
    double dx = 1.0 / n, pi = 0.0;
    volatile double sum[P][PAD] = {{0.0}};
    #pragma omp parallel num_threads(P)
    {
        int id = omp_get_thread_num();
        for (long i = id; i < n; i += P) { double x = (i + 0.5) * dx; sum[id][0] += 4.0 / (1.0 + x*x); }
    }
    for (int k = 0; k < P; k++) pi += sum[k][0];
    return pi * dx;
}
double local_critical(void) {                   /* 區域變數累加，最後 critical 一次 */
    double dx = 1.0 / n, pi = 0.0;
    #pragma omp parallel num_threads(P)
    {
        double sum = 0.0;                       /* 講義漏了初始化 */
        #pragma omp for
        for (long i = 0; i < n; i++) { double x = (i + 0.5) * dx; sum += 4.0 / (1.0 + x*x); }
        #pragma omp critical
        pi += sum * dx;
    }
    return pi;
}
double reduction(void) {
    double dx = 1.0 / n, sum = 0.0;
    #pragma omp parallel for num_threads(P) reduction(+:sum)
    for (long i = 0; i < n; i++) { double x = (i + 0.5) * dx; sum += 4.0 / (1.0 + x*x); }
    return sum * dx;
}
int main(void) {
    struct { const char *name; double (*f)(void); } v[] = {
        {"serial", serial}, {"naive array", naive}, {"padded array", padded},
        {"local + critical", local_critical}, {"reduction", reduction}};
    double t1 = 0;
    for (int k = 0; k < 5; k++) {
        double best = 1e30, pi = 0;
        for (int r = 0; r < 3; r++) {
            double t0 = omp_get_wtime(); pi = v[k].f(); double t = omp_get_wtime() - t0;
            if (t < best) best = t;
        }
        if (k == 0) t1 = best;
        printf("%-17s pi=%.10f  T=%.3f s  S=%.2f\n", v[k].name, pi, best, t1 / best);
    }
    return 0;
}
