#include <stdio.h>
#include <math.h>
#include <omp.h>

static double f(double x) { return sqrt(x); }

static double quad(double a, double b, double fa, double fb, double tol, int depth) {
    double m = 0.5 * (a + b), fm = f(m);
    double big = 0.5 * (fa + fb) * (b - a);
    double sml = 0.5 * (fa + fm) * (m - a) + 0.5 * (fm + fb) * (b - m);
    if (fabs(sml - big) < tol || depth > 40) return sml;
    double l, r;
    #pragma omp task shared(l) if(depth < 8)        /* 太深就不再產生 task */
    l = quad(a, m, fa, fm, tol / 2, depth + 1);
    #pragma omp task shared(r) if(depth < 8)
    r = quad(m, b, fm, fb, tol / 2, depth + 1);
    #pragma omp taskwait
    return l + r;
}
int main(void) {
    double area = 0;
    #pragma omp parallel num_threads(4)
    #pragma omp single
    area = quad(0.0, 1.0, f(0.0), f(1.0), 1e-5, 0);
    printf("area = %.8f, error = %.1e\n", area, fabs(area - 2.0 / 3.0));
    return 0;
}
