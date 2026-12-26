#include <mpi.h>
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char **argv) {
    MPI_Init(&argc, &argv);
    int size, rank, n = atoi(argv[1]);             /* 每則訊息幾個 int */
    MPI_Comm_size(MPI_COMM_WORLD, &size);
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    int next = (rank + 1) % size, prev = (rank - 1 + size) % size;
    int *out = malloc(n * sizeof(int)), *in = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) out[i] = rank;

    MPI_Sendrecv(out, n, MPI_INT, next, 0,                       /* 送和收一起交給 MPI */
                 in,  n, MPI_INT, prev, 0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);

    printf("Process %d received %d from process %d\n", rank, in[0], prev);
    free(out); free(in);
    MPI_Finalize();
    return 0;
}
