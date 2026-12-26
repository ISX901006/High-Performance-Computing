#include <mpi.h>
#include <stdio.h>

int main(int argc, char **argv) {
    MPI_Init(&argc, &argv);                    /* 之後才能用其他 MPI 函式 */
    int size, rank;
    MPI_Comm_size(MPI_COMM_WORLD, &size);      /* 總共幾個 process */
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);      /* 我是第幾個，從 0 開始 */
    printf("Hello from rank %d of %d\n", rank, size);
    MPI_Finalize();
    return 0;
}
