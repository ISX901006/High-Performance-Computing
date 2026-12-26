#include <mpi.h>
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char **argv) {
    MPI_Init(&argc, &argv);
    int size, rank, n = 10;                              /* 10 不能被 4 整除 */
    MPI_Comm_size(MPI_COMM_WORLD, &size);
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);

    int *cnt = malloc(size * sizeof(int)), *off = malloc(size * sizeof(int));
    for (int k = 0; k < size; k++) {
        cnt[k] = n / size + (k < n % size);
        off[k] = k ? off[k-1] + cnt[k-1] : 0;
    }
    double *A = NULL, *B = NULL, *C = NULL;
    if (rank == 0) {                                     /* 只有 root 需要完整陣列 */
        A = malloc(n * sizeof(double)); B = malloc(n * sizeof(double)); C = malloc(n * sizeof(double));
        for (int i = 0; i < n; i++) { A[i] = i + 1; B[i] = (i + 1) * 10; }
    }
    int m = cnt[rank];
    double *a = malloc(m * sizeof(double)), *b = malloc(m * sizeof(double)), *c = malloc(m * sizeof(double));
    MPI_Scatterv(A, cnt, off, MPI_DOUBLE, a, m, MPI_DOUBLE, 0, MPI_COMM_WORLD);
    MPI_Scatterv(B, cnt, off, MPI_DOUBLE, b, m, MPI_DOUBLE, 0, MPI_COMM_WORLD);
    for (int i = 0; i < m; i++) c[i] = a[i] + b[i];
    MPI_Gatherv(c, m, MPI_DOUBLE, C, cnt, off, MPI_DOUBLE, 0, MPI_COMM_WORLD);

    if (rank == 0) { for (int i = 0; i < n; i++) printf("%.0f ", C[i]); printf("\n"); }
    free(a); free(b); free(c); free(A); free(B); free(C); free(cnt); free(off);
    MPI_Finalize();
    return 0;
}
