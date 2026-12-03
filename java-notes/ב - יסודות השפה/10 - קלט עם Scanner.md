---
publish: true
url: basics/10-scanner
description: "קריאת קלט מהמקלדת, ולמה כמעט תמיד עדיף nextLine."
---
# חלק 10: קלט עם Scanner

## הכרות עם Scanner

`Scanner` היא מחלקה שמגיעה מה-JDK, שמאפשרת לקרוא קלט ממקורות שונים - אנחנו נשתמש בה כאן כדי לקרוא קלט מהמקלדת, וזה בעיקר ישרת אתכם בתרגיל שבו תצטרכו לבנות אפליקציית קונסול שקוראת מידע מהמשתמש.

כדי להשתמש בו, יוצרים מופע שלו בתוך `main`, ומעבירים לו את המקור שממנו יימשך המידע. אנחנו מכירים כבר את `System.out`, שדרכו אנחנו כותבים מידע למסך - ובאופן דומה, יש שדה `public static` נוסף במחלקה `System` בשם `in`, שמייצג את המקלדת ומאפשר לקרוא ממנה מידע:

```java
Scanner scanner = new Scanner(System.in);
```

ל-`Scanner` יש מתודות נוחות מאוד לעבודה עם קלט: `nextInt`, `nextDouble`, `nextBoolean`, `nextByte` וכן הלאה - כולן מנסות להמיר את מה שהמשתמש הקליד לטיפוס המבוקש, ואם הן לא מצליחות, הן זורקות חריגה (בדרך כלל `InputMismatchException`).

```java
Scanner scanner = new Scanner(System.in);

System.out.print("Enter an integer: ");
while (!scanner.hasNextInt()) {
    System.out.println("This is not a number!!!");
    scanner.nextLine(); // throw away what the user typed
    System.out.print("Enter an integer: ");
}
int userIntegerInput = scanner.nextInt();

System.out.print("Enter a double: ");
double d = scanner.nextDouble();

System.out.print("Enter a string: ");
String str = scanner.next();

System.out.println("int = " + userIntegerInput + ", double = " + d + ", string = " + str);
```

שימו לב ללולאת ה-`while`: המתודה `hasNextInt` בודקת אם מה שהמשתמש הקליד הוא מספר שלם, בלי לקרוא אותו בפועל. כל עוד הקלט לא תקין, זורקים את השורה עם `nextLine` ומבקשים מהמשתמש מספר חדש, ולא יוצאים מהלולאה עד שבאמת יש מספר שלם תקין לקרוא. ככה בודקים את הקלט מראש, והתוכנית לא קורסת על `InputMismatchException`. יש גם דרך שנייה: לנסות לקרוא, ולתפוס את החריגה אם היא נזרקת. נכיר אותה כשנלמד על [[ג - תכנות מונחה עצמים/17 - Exceptions|Exceptions]]. שימו לב גם שהמתודות `nextInt`, `nextDouble` וכן הלאה הן מתודות חוסמות (blocking) - הריצה של התוכנית לא תמשיך עד שהמשתמש יזין ערך וילחץ Enter. ברירת המחדל להפרדה בין ערכים היא רווח.

---

**next מול nextLine**

יש ניואנס חשוב שכדאי להכיר בקריאת מחרוזות: יש שתי מתודות שקוראות מחרוזת, `next` ו-`nextLine`, וההבדל ביניהן מהותי. המתודה `next`תקרא את מה שהמשתמש הקליד, אבל רק _עד הרווח הראשון_ - כאילו רווח הוא מפריד בין מילים. `nextLine`, לעומת זאת, קוראת שורה שלמה, עד שהמשתמש לוחץ Enter.

בואו נראה דוגמה שממחישה בעיה נפוצה סביב זה:

```java
Scanner scanner = new Scanner(System.in);

System.out.println("Enter first name: ");
String firstName = scanner.next();

System.out.println("Enter last name: ");
String lastName = scanner.next();

System.out.println("First name is: " + firstName);
System.out.println("Last name is: " + lastName);
```

אם המשתמש יקליד בדיוק כמו שציפינו - "John" ואחריו Enter, ואז "Locke" ואחריו Enter - הכל יעבוד מצוין. אבל אם המשתמש, בטעות (או מתוך נוחות), יקליד ישר "John Locke" בשורה אחת ולוחץ Enter פעם אחת - התוכנית לא תקרוס, אבל היא גם לא תבקש ממנו את השם המשפחה בנפרד! מה שקורה מאחורי הקלעים: `Scanner` מחזיק מאגר פנימי (buffer) - כל מה שהמשתמש מקליד עד ה-Enter נכנס לתוכו. הקריאה הראשונה ל-`next` שולפת ממנו רק את המילה הראשונה, "John", ומשאירה בתוך המאגר את השאר, "Locke". הקריאה השנייה ל-`next`בודקת קודם כל אם יש כבר משהו במאגר - ומוצאת שם את "Locke", ומחזירה אותו מיד, בלי לחכות בכלל לקלט חדש מהמשתמש.

בגלל הבעיה הזאת, כמעט אין סיבה טובה להשתמש ב-`next` - עדיף כמעט תמיד להשתמש ב-`nextLine`, כדי לקרוא שורות שלמות של טקסט מהמשתמש:

```java
Scanner scanner = new Scanner(System.in);

System.out.println("Enter full name: ");
String fullName = scanner.nextLine();

System.out.println("Full name is: " + fullName);
```

