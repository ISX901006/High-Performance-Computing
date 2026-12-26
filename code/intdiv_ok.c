#include <stdio.h>

int main(void) {
    int serial = 3, total = 10, p = 4;
    double alpha = (double)serial / total;
    double s = 1.0 / (alpha + (1.0 - alpha) / p);
    printf("alpha = %.2f, S = %.2f\n", alpha, s);
    return 0;
}
