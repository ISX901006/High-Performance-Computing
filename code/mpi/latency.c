#include <mpi.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(int argc, char **argv) {
    MPI_Init(&argc, &argv);
    int rank;
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    int max = 1 << 24;
    char *buf = malloc(max);
    memset(buf, 0, max);
    for (int m = 1; m <= max; m *= 64) {
        int reps = m < 100000 ? 20000 : 200;
        MPI_Barrier(MPI_COMM_WORLD);
        double t0 = MPI_Wtime();
        for (int r = 0; r < reps; r++) {
            if (rank == 0) {
                MPI_Send(buf, m, MPI_CHAR, 1, 0, MPI_COMM_WORLD);
                MPI_Recv(buf, m, MPI_CHAR, 1, 0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
            } else {
                MPI_Recv(buf, m, MPI_CHAR, 0, 0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
                MPI_Send(buf, m, MPI_CHAR, 0, 0, MPI_COMM_WORLD);
            }
        }
        double t = (MPI_Wtime() - t0) / (2.0 * reps);         /* 單程時間 */
        if (rank == 0) printf("%9d B  %10.2f us  %8.3f GB/s\n", m, t * 1e6, m / t / 1e9);
    }
    free(buf);
    MPI_Finalize();
    return 0;
}
