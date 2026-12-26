#include <stdio.h>

int main(void) {
    int    n = 3;                      /* 整數，要先宣告型別 */
    double a[2][3] = {{1, 2, 3},
                      {4, 5, 6}};      /* 2 列 3 行，共 6 個 double */
    double sum = 0.0;                  /* 累加前一定要初始化 */

    for (int i = 0; i < 2; i++) {      /* i++ 就是 i = i + 1 */
        for (int j = 0; j < n; j++) {
            sum += a[i][j];
        }
    }

    double *p = &a[0][0];              /* p 存的是位址 */
    printf("sum = %.1f\n", sum);
    printf("p[3] = %.1f, a[1][0] = %.1f\n", p[3], a[1][0]);
    printf("a[0][0] to a[0][1]: %ld bytes\n",
           (long)((char *)&a[0][1] - (char *)&a[0][0]));
    printf("a[0][0] to a[1][0]: %ld bytes\n",
           (long)((char *)&a[1][0] - (char *)&a[0][0]));
    return 0;
}
