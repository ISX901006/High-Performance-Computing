#include <stdio.h>
#include <omp.h>

long fib_seq(int n) { return n < 2 ? n : fib_seq(n - 1) + fib_seq(n - 2); }

long fib(int n, int cutoff) {
    if (n < 2) return n;
    if (n < cutoff) return fib_seq(n);     /* 太小就不再產生 task */
    long x, y;
    #pragma omp task shared(x)
    x = fib(n - 1, cutoff);
    #pragma omp task shared(y)
    y = fib(n - 2, cutoff);
    #pragma omp taskwait                   /* 少了這行，x、y 可能還沒算好 */
    return x + y;
}
int main(void) {
    int n = 32; long r = 0; double t0, t1;
    t0 = omp_get_wtime(); r = fib_seq(n); t1 = omp_get_wtime() - t0;
    printf("sequential      fib=%ld  T=%.3f s\n", r, t1);
    int cut[] = {2, 20};
    for (int k = 0; k < 2; k++) {
        t0 = omp_get_wtime();
        #pragma omp parallel num_threads(4)
        #pragma omp single
        r = fib(n, cut[k]);
        double t = omp_get_wtime() - t0;
        printf("task cutoff=%-3d fib=%ld  T=%.3f s  S=%.2f\n", cut[k], r, t, t1 / t);
    }
    return 0;
}
