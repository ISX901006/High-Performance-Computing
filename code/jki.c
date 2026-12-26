#include <stdio.h>
#include <stdlib.h>
#include <omp.h>
#define LOOP(x) for (int x = 0; x < n; x++)
int main(void) {
    for (int n = 256; n <= 1024; n *= 2) {
        size_t m = (size_t)n * n;
        double *a = malloc(8*m), *b = malloc(8*m), *c = calloc(m, 8);
        LOOP(i) LOOP(j) { a[i*n+j] = (i*n+j) % 7; b[i*n+j] = (i*n+j) % 5; }
        double t0 = omp_get_wtime();
        LOOP(i) LOOP(j) LOOP(k) c[i*n+j] += a[i*n+k] * b[k*n+j];
        double t1 = omp_get_wtime();
        LOOP(j) LOOP(k) LOOP(i) c[i*n+j] += a[i*n+k] * b[k*n+j];
        double t2 = omp_get_wtime();
        printf("n=%d ijk %.2f jki %.2f GFLOPS (%g)\n", n, 2.*n*m/(t1-t0)/1e9, 2.*n*m/(t2-t1)/1e9, c[5]);
        free(a); free(b); free(c);
    }
}
