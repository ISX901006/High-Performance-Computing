#include <stdio.h>
#include <stdlib.h>
#include <complex.h>
#include <omp.h>
#define W 400
#define H 400
#define MAX_ITER 1000

static int mandelbrot(double complex c) {
    double complex z = 0;
    int iter = 0;
    while (creal(z)*creal(z) + cimag(z)*cimag(z) <= 4.0 && iter < MAX_ITER) { z = z*z + c; iter++; }
    return iter;
}
int main(void) {
    int *img = malloc(sizeof(int) * W * H);
    double busy[4];
    const char *names[] = {"serial", "static", "static,1", "dynamic,1", "guided,1"};
    omp_sched_t kind[]  = {omp_sched_static, omp_sched_static, omp_sched_static, omp_sched_dynamic, omp_sched_guided};
    int chunk[]         = {0, 0, 1, 1, 1};
    double t1 = 0;
    for (int k = 0; k < 5; k++) {
        int p = k == 0 ? 1 : 4;
        omp_set_schedule(kind[k], chunk[k]);
        double t0 = omp_get_wtime();
        #pragma omp parallel num_threads(p)
        {
            double s = omp_get_wtime();
            #pragma omp for schedule(runtime) nowait
            for (int i = 0; i < H; i++)
                for (int j = 0; j < W; j++)
                    img[i*W + j] = mandelbrot(-2.0 + 3.0*j/W + (-1.5 + 3.0*i/H) * I);
            busy[omp_get_thread_num()] = omp_get_wtime() - s;
        }
        double t = omp_get_wtime() - t0;
        if (k == 0) t1 = t;
        printf("%-10s T=%.3f s  S=%.2f  busy:", names[k], t, t1 / t);
        for (int q = 0; q < p; q++) printf(" %.3f", busy[q]);
        printf("\n");
    }
    free(img);
    return 0;
}
