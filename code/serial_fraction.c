#include <stdio.h>

double serial_fraction(double s, int p) {
    return (1.0 / s - 1.0 / p) / (1.0 - 1.0 / p);   /* 1.0 避免整數除法 */
}

int main(void) {
    int    p[] = {2, 4, 8};
    double T1 = 60.0, T[] = {33.0, 19.5, 12.75};
    for (int k = 0; k < 3; k++) {
        double s = T1 / T[k];
        printf("p=%d  S=%.3f  E=%.3f  cost=%.1f  alpha=%.3f\n",
               p[k], s, s / p[k], p[k] * T[k], serial_fraction(s, p[k]));
    }
    return 0;
}
