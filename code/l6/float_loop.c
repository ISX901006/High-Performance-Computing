#include <stdio.h>

int main(void) {
    double a = 0.0, b = 1.0, d = 0.1, area = 0.0;
    int count = 0;
    for (double x = a; x < b; x = x + d) {       /* 講義寫法：用浮點數當計數器 */
        area += 0.5 * (x + (x + d)) * d;         /* f(x) = x，正確面積 0.5 */
        count++;
    }
    printf("float loop: %d intervals, area = %.4f\n", count, area);

    int n = 10;
    area = 0.0;
    for (int i = 0; i < n; i++) {                /* 修正：整數計數，位置用乘的 */
        double x = a + i * d;
        area += 0.5 * (x + (x + d)) * d;
    }
    printf("int loop  : %d intervals, area = %.4f\n", n, area);
    return 0;
}
