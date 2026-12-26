#include <mpi.h>
#include <stdio.h>
#include <math.h>

int main(int argc, char **argv) {
    MPI_Init(&argc, &argv);
    int size, rank, n = 10;
    MPI_Comm_size(MPI_COMM_WORLD, &size);
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    int q = n / size, r = n % size;
    int low = rank * q + (rank < r ? rank : r), cnt = q + (rank < r);

    double s = 0, sum, d = 0, dsum;
    for (int i = low; i < low + cnt; i++) s += i + 1;            /* 資料是 1..n */
    MPI_Allreduce(&s, &sum, 1, MPI_DOUBLE, MPI_SUM, MPI_COMM_WORLD);
    double mean = sum / n;                                       /* 每個 rank 都需要 */
    for (int i = low; i < low + cnt; i++) d += (i + 1 - mean) * (i + 1 - mean);
    MPI_Reduce(&d, &dsum, 1, MPI_DOUBLE, MPI_SUM, 0, MPI_COMM_WORLD);
    if (rank == 0) printf("Mean = %.4f, StdDev = %.4f\n", mean, sqrt(dsum / n));
    MPI_Finalize();
    return 0;
}
