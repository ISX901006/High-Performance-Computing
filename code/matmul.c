#include <stdio.h>
#include <stdlib.h>
#include <omp.h>

static void ijk(int n, double *a, double *b, double *c) {
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            for (int k = 0; k < n; k++)
                c[i*n + j] += a[i*n + k] * b[k*n + j];   /* b 每次跳一整列 */
}

static void ikj(int n, double *a, double *b, double *c) {
    for (int i = 0; i < n; i++)
        for (int k = 0; k < n; k++)
            for (int j = 0; j < n; j++)
                c[i*n + j] += a[i*n + k] * b[k*n + j];   /* b、c 都連續讀 */
}

int main(void) {
    int sizes[] = {256, 512, 1024};
    for (int s = 0; s < 3; s++) {
        int n = sizes[s];
        double *a = malloc(sizeof(double) * n * n);
        double *b = malloc(sizeof(double) * n * n);
        double *c = calloc((size_t)n * n, sizeof(double));
        double *d = calloc((size_t)n * n, sizeof(double));
        for (int i = 0; i < n * n; i++) { a[i] = i % 7; b[i] = i % 5; }
        double flops = 2.0 * n * n * n;
        double t0 = omp_get_wtime(); ijk(n, a, b, c);
        double t1 = omp_get_wtime(); ikj(n, a, b, d);
        double t2 = omp_get_wtime();
        int same = 1;
        for (int i = 0; i < n * n; i++) if (c[i] != d[i]) same = 0;
        printf("n=%4d  ijk %.2f GFLOPS  ikj %.2f GFLOPS  same result: %s\n",
               n, flops/(t1-t0)/1e9, flops/(t2-t1)/1e9, same ? "yes" : "no");
        free(a); free(b); free(c); free(d);
    }
    return 0;
}
