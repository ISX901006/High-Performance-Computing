#include <stdio.h>
#include <math.h>
#include <omp.h>
#define N 10
#define NT 100

static void init(double u[N][N]) {
    for (int i = 0; i < N; i++) for (int j = 0; j < N; j++)
        u[i][j] = (i == N/2 && j == N/2) ? 100.0 : 0.0;
}
static double maxdiff(double a[N][N], double b[N][N]) {
    double m = 0;
    for (int i = 0; i < N; i++) for (int j = 0; j < N; j++) m = fmax(m, fabs(a[i][j] - b[i][j]));
    return m;
}
#define UPDATE(u) if (!(i == N/2 && j == N/2)) \
    u[i][j] = 0.25 * (u[i+1][j] + u[i-1][j] + u[i][j+1] + u[i][j-1])

int main(void) {
    static double s[N][N], bad[N][N], ok[N][N];
    init(s);
    for (int t = 0; t < NT; t++)
        for (int i = 1; i < N-1; i++) for (int j = 1; j < N-1; j++) { UPDATE(s); }

    int differ = 0;
    for (int run = 0; run < 200; run++) {
        init(bad);
        for (int t = 0; t < NT; t++) {
            #pragma omp parallel for collapse(2) num_threads(4)      /* data race */
            for (int i = 1; i < N-1; i++) for (int j = 1; j < N-1; j++) { UPDATE(bad); }
        }
        if (maxdiff(s, bad) > 0) differ++;
    }
    printf("collapse only   : %d of 200 runs differ from serial\n", differ);

    differ = 0;
    for (int run = 0; run < 200; run++) {
        init(ok);
        for (int t = 0; t < NT; t++) {
            #pragma omp parallel for collapse(2) ordered(2) num_threads(4)
            for (int i = 1; i < N-1; i++) for (int j = 1; j < N-1; j++) {
                #pragma omp ordered depend(sink: i-1,j) depend(sink: i,j-1)
                UPDATE(ok);
                #pragma omp ordered depend(source)
            }
        }
        if (maxdiff(s, ok) > 0) differ++;
    }
    printf("ordered depend  : %d of 200 runs differ from serial\n", differ);
    return 0;
}
