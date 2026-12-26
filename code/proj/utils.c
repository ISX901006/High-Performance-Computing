#include "utils.h"

double estimate_pi(long n) {
    double dx = 1.0 / n, sum = 0.0;
    #pragma omp parallel for reduction(+:sum)
    for (long i = 0; i < n; i++) {
        double x = (i + 0.5) * dx;
        sum += 4.0 / (1.0 + x * x);
    }
    return sum * dx;
}
