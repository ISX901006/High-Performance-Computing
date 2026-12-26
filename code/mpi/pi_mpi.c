#include <mpi.h>
#include <stdio.h>

int main(int argc, char **argv) {
    MPI_Init(&argc, &argv);
    int size, rank;
    long n = 0;
    MPI_Comm_size(MPI_COMM_WORLD, &size);
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    if (rank == 0) n = 400000000L;
    MPI_Bcast(&n, 1, MPI_LONG, 0, MPI_COMM_WORLD);       /* 每個 rank 都要呼叫 */

    MPI_Barrier(MPI_COMM_WORLD);
    double t0 = MPI_Wtime(), dx = 1.0 / n, sum = 0.0, pi = 0.0;
    for (long i = rank; i < n; i += size) {              /* cyclic 分配 */
        double x = (i + 0.5) * dx;
        sum += 4.0 / (1.0 + x * x);
    }
    sum *= dx;
    MPI_Reduce(&sum, &pi, 1, MPI_DOUBLE, MPI_SUM, 0, MPI_COMM_WORLD);
    double t = MPI_Wtime() - t0;
    if (rank == 0) printf("p=%d  pi=%.12f  T=%.3f s\n", size, pi, t);
    MPI_Finalize();
    return 0;
}
