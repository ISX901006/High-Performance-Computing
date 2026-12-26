#include <stdio.h>
#include <stdlib.h>
#include <omp.h>
#define n 1200

static double calc(int i, int j) {               /* 每個元素花費大致相同 */
    double s = 0;
    for (int k = 1; k <= 100; k++) s += 1.0 / (i + j + k);
    return s;
}
int main(void) {
    static double a[n][n];
    int i, j;                                    /* 照題目，j 宣告在外面 */
    double t0, t1, t;

    t0 = omp_get_wtime();
    for (i = 0; i < n; i++) for (j = 0; j <= i; j++) a[i][j] = calc(i, j);
    t1 = omp_get_wtime() - t0;
    printf("sequential        T=%.4f s\n", t1);

    t0 = omp_get_wtime();
    #pragma omp parallel for private(j) schedule(static)          /* (a) */
    for (i = 0; i < n; i++) for (j = 0; j <= i; j++) a[i][j] = calc(i, j);
    t = omp_get_wtime() - t0; printf("(a) static        T=%.4f s  S=%.2f\n", t, t1 / t);

    t0 = omp_get_wtime();
    #pragma omp parallel for private(j) schedule(static, 1)       /* (b) */
    for (i = 0; i < n; i++) for (j = 0; j <= i; j++) a[i][j] = calc(i, j);
    t = omp_get_wtime() - t0; printf("(b) static,1      T=%.4f s  S=%.2f\n", t, t1 / t);

    t0 = omp_get_wtime();
    #pragma omp parallel for private(j) schedule(dynamic, 1)      /* (c) */
    for (i = 0; i < n; i++) for (j = 0; j <= i; j++) a[i][j] = calc(i, j);
    t = omp_get_wtime() - t0; printf("(c) dynamic,1     T=%.4f s  S=%.2f\n", t, t1 / t);
    printf("check %.6f\n", a[n-1][n-1]);
    return 0;
}
