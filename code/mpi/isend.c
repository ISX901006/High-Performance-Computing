#include <mpi.h>
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char **argv) {
    MPI_Init(&argc, &argv);
    int rank, got, n = 100 * 1024 * 1024;          /* 100 MiB */
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    char *out = malloc(n), *in = malloc(n);
    for (int i = 0; i < n; i++) out[i] = 'a' + rank;

    MPI_Request req[2];
    MPI_Status st[2];
    MPI_Irecv(in,  n, MPI_CHAR, 1 - rank, 99, MPI_COMM_WORLD, &req[0]);
    MPI_Isend(out, n, MPI_CHAR, 1 - rank, 99, MPI_COMM_WORLD, &req[1]);
    /* 這裡可以先算別的，但不能改 out，也不能讀 in */
    MPI_Waitall(2, req, st);

    MPI_Get_count(&st[0], MPI_CHAR, &got);
    printf("Rank %d received %d bytes of '%c'\n", rank, got, in[n - 1]);
    free(out); free(in);
    MPI_Finalize();
    return 0;
}
