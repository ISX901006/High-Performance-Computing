#include <mpi.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(int argc, char **argv) {
    MPI_Init(&argc, &argv);
    int size, rank, n = atoi(argv[1]);
    MPI_Comm_size(MPI_COMM_WORLD, &size);
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    if (n % size) { if (!rank) fprintf(stderr, "n must be divisible by p\n"); MPI_Abort(MPI_COMM_WORLD, 1); }
    int rows = n / size;
    size_t bytes = (size_t)n * n * sizeof(double);
    double *A = NULL, *C = NULL, *B = malloc(bytes);
    double *a = malloc(bytes / size), *c = calloc((size_t)rows * n, sizeof(double));
    if (rank == 0) {
        A = malloc(bytes); C = malloc(bytes);
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) { A[i*n+j] = i + j; B[i*n+j] = i * j; }
    }
    MPI_Barrier(MPI_COMM_WORLD);
    double t0 = MPI_Wtime();
    MPI_Scatter(A, rows * n, MPI_DOUBLE, a, rows * n, MPI_DOUBLE, 0, MPI_COMM_WORLD);   /* 1 */
    MPI_Bcast(B, n * n, MPI_DOUBLE, 0, MPI_COMM_WORLD);                                 /* 2 */
    double t1 = MPI_Wtime();
    for (int i = 0; i < rows; i++)                                                      /* 3 */
        for (int k = 0; k < n; k++)
            for (int j = 0; j < n; j++) c[i*n+j] += a[i*n+k] * B[k*n+j];
    double t2 = MPI_Wtime();
    MPI_Gather(c, rows * n, MPI_DOUBLE, C, rows * n, MPI_DOUBLE, 0, MPI_COMM_WORLD);    /* 4 */
    double t3 = MPI_Wtime();
    if (rank == 0) {
        double want = 0; int i = n - 1, j = n - 1;
        for (int k = 0; k < n; k++) want += (double)(i + k) * ((double)k * j);
        printf("p=%d  total=%.3f s  scatter+bcast=%.4f  compute=%.3f  gather=%.4f  %s\n", size, t3 - t0,
               t1 - t0, t2 - t1, t3 - t2, C[(size_t)i*n+j] == want ? "correct" : "WRONG");
    }
    free(A); free(B); free(C); free(a); free(c);
    MPI_Finalize();
    return 0;
}
