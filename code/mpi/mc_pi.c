#include <mpi.h>
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char **argv) {
    MPI_Init(&argc, &argv);
    int size, rank;
    long n = atol(argv[1]), hit = 0, total = 0;
    MPI_Comm_size(MPI_COMM_WORLD, &size);
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    long mine = n / size + (rank < n % size);          /* 餘數也要分出去 */
    unsigned int seed = 12345u + 7919u * rank;         /* 每個 rank 不同的種子 */
    for (long i = 0; i < mine; i++) {
        double x = (double)rand_r(&seed) / RAND_MAX, y = (double)rand_r(&seed) / RAND_MAX;
        hit += x * x + y * y <= 1.0;
    }
    MPI_Reduce(&hit, &total, 1, MPI_LONG, MPI_SUM, 0, MPI_COMM_WORLD);
    if (rank == 0) printf("n=%ld  pi ~ %.6f\n", n, 4.0 * total / n);
    MPI_Finalize();
    return 0;
}
