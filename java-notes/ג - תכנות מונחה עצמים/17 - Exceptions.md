---
publish: true
url: oop/17-exceptions
description: "try, catch ו־finally, checked מול unchecked, וזריקת חריגות משלכם."
---
# חלק 17: Exceptions

הנושא הבא שנעבור עליו הוא נושא ה-Exceptions - חריגות. מי שלמד C++ כבר נתקל במנגנון דומה, אבל יש לא מעט הבדלים בין העולם הזה ב-Java לבין C++.

Exceptions הוא בעצם מנגנון לטיפול בתקלות ובשגיאות שקורות בזמן ריצה. בעבר, עוד לפני שהיה מנגנון כזה (בעולמות כמו C++ הישנות של שנות ה-70 וה-80), כשתוכנית נתקלה בבעיה בזמן ריצה - למשל ניסיון לחלק במספר ב-0, או פנייה למקום לא חוקי במערך - התוכנית פשוט קרסה. היא נעצרה לחלוטין, נסגרה, והחזירה למשתמש פלט של שגיאה שלרוב לא היה לו מה לעשות איתו. המערכת לא הייתה סבלנית לתקלות כאלה.

עם הזמן, מתכנתים הבינו שיש סוגים שונים של תקלות, שאולי אפשר לתפוס אותן, להבין שהן קרו, ואפילו לטפל בהן - ומכאן נולד מנגנון החריגות. אפשר לדמיין את זה כמו תפוח אדמה לוהט: כשקורית תקלה, נוצר "תפוח אדמה" כזה - אי אפשר להחזיק אותו, אז זורקים אותו הלאה למישהו אחר שיתפוס אותו. אם מי שתפס אותו יודע מה לעשות עם התקלה - הוא יכול לתקן את המצב, להדפיס הודעה למשתמש, או אפילו להחליט לסגור את התוכנית בכל זאת - אבל לפחות יש לו את הבחירה. אם הוא לא יודע מה לעשות עם התקלה (היא "מעבר לסקופ" שלו), הוא זורק אותה אחורה, למי שקרא לו. וכך זה ממשיך במעלה שרשרת הקריאות - פונקציה שקוראת לפונקציה שקוראת לפונקציה - עד שמישהו לאורך הדרך יודע לטפל בתקלה, או עד שהיא מגיעה עד ה-`main` ואף אחד לא טיפל בה, ואז התוכנית כולה קורסת.

מכיוון שאנחנו בשפה מונחת עצמים, גם ה-Exception עצמו ממודל כאובייקט: כשקורית תקלה, נוצר מופע של מחלקת חריגה מסוימת, וה"זריקה" שלו (thrown) היא בעצם זריקה של האובייקט הזה במעלה ה-stack. כל פונקציה בדרך יכולה, אם היא רוצה, "לתפוס" (`catch`) את החריגה ולטפל בה - ולאחר שטיפלנו בה, בניגוד למצב הישן, התוכנית פשוט ממשיכה כרגיל.

---

**try, catch ו-finally**

בואו נראה קוד לדוגמה. יש פונקציה `Divide` שמקבלת שני מספרים מהמשתמש (דרך מחלקה בשם `Scanner`, שנדבר עליה עוד מעט - בינתיים תחשבו עליה כקופסה שחורה שמביאה קלט מהמקלדת) ומחלקת אחד בשני.

מה יכול להשתבש כאן? ראשית, המספר השני יכול להיות 0 - ואי אפשר לחלק ב-0. שנית, המשתמש יכול להכניס מחרוזת שהיא לא בכלל מספר - ואז נכשל הניסיון להמיר אותה למספר שלם.

```java
public class ExceptionExample {
    public static void main(String[] args) {

        Scanner scanner = new Scanner(System.in);

        int num1, num2;
        double result;

        System.out.println("Enter 2 numbers: ");
        num1 = scanner.nextInt();
        num2 = scanner.nextInt();

        result = num1 / num2;
        System.out.println(num1 + " / " + num2 + " = " + result);
    }
}
```

אם נריץ את זה ונכניס את המספרים 9 ו-0, נקבל את החריגה `ArithmeticException` וכל התוכנית תקרוס - אף אחד לא תפס אותה, אין כאן שום `try` ו-`catch`. אם נכניס 9 ואת האות "a", נקבל חריגה אחרת, `InputMismatchException`, כי `Scanner` לא מצליח להמיר את הקלט למספר שלם.

שימו לב לפלט שמודפס כשהתוכנית קורסת - הוא נקרא stack trace, וזה בעצם המראה-מקום המדויק היכן קרתה התקלה: באיזו מחלקה, באיזו מתודה, ואפילו באיזו שורת קוד. לאמא שלכם זה לא אומר כלום, אבל למפתחים זה זהב - זה קצה חוט שמאפשר לכם להבין מה גרם לתקלה ואיך הגעתם אליה.

עכשיו בואו נוסיף טיפול נכון בתקלות. משפט ה-`try` פותח בלוק קוד שאנחנו חושדים שהוא עלול לזרוק חריגה, ועל כן אנחנו עוטפים אותו. כדי לתפוס חריגה משתמשים במילת המפתח `catch`, שמקבלת שני ארגומנטים: את סוג החריגה שאנחנו רוצים לתפוס, ואת השם של המשתנה שדרכו נוכל לגשת לאותו מופע של החריגה (בדיוק כמו שהיינו כותבים `Student s` - גם כאן `ArithmeticException e` הוא בעצם הגדרת משתנה מסוג מסוים). לכל `catch` יש גם בלוק קוד משלו, שמכיל את כל הפעולות שאנחנו רוצים לבצע כשתפסנו את התקלה. בסוף אפשר גם להוסיף בלוק `finally`, שמתבצע תמיד - בין אם הייתה חריגה ובין אם לא, ואפילו רגע לפני `return`.

```java
public class ExceptionExampleWithHandling {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        int num1=0, num2=0;
        double result=0;

        System.out.println("Enter 2 numbers: ");
        try {
            num1 = scanner.nextInt();
            num2 = scanner.nextInt();

            result = num1 / num2;
        } catch (InputMismatchException inputMismatchException) {
            System.out.println("user entered strings: " + inputMismatchException.getMessage());
        } catch (ArithmeticException arithmeticException) {
            System.out.println("Cannot divide by 0: " + arithmeticException.getMessage());
        }
        finally {
            System.out.println("In any case - get here.");
        }
        System.out.println(num1 + " / " + num2 + " = " + result);
    }
}
```

אם נריץ ונכניס 4 ו-2 נקבל את התוצאה, נעבור דרך ה-`finally`, והתוכנית תמשיך כרגיל אחרי כל בלוק ה-try/catch. אם נכניס 8 ו-0, ניפול לתוך ה-`catch` של `ArithmeticException`, נדפיס "Cannot divide by 0", נעבור דרך ה-`finally`, והתוכנית תמשיך הלאה - בלי לקרוס! אם נכניס 4 ואת המחרוזת "moshe", ניפול הפעם לתוך ה-`catch` של `InputMismatchException`. בכל מקרה, ה-`finally`תמיד יתבצע, וגם אחרי בלוק ה-try/catch כולו, הקוד ממשיך כרגיל - זה בדיוק היופי במנגנון החריגות.

---

יכולים להיות לבלוק `try` יחיד כמה בלוקים של `catch`, כדי לתפוס כמה סוגים שונים של תקלות. כשחריגה נזרקת, המערכת עוברת על בלוקי ה-`catch` לפי הסדר שבו הם כתובים, ובודקת לפי היררכיית הירושה איזה מהם מתאים לתפוס אותה. `ArithmeticException`, למשל, יורש מ-`Exception`(דרך `RuntimeException`, כפי שנראה מיד), ולכן אם יש `catch` ל-`ArithmeticException` ואחריו `catch` כללי יותר ל-`Exception`, החריגה תיתפס בבלוק הראשון שמתאים לה - ואף אחד מבלוקי ה-`catch` האחרים לא ירוץ, גם אם הם היו מתאימים.

בגלל זה, הסדר חשוב מאוד: תמיד שמים קודם את בלוקי ה-`catch` הספציפיים והייעודיים יותר, ורק בסוף - אם בכלל - את בלוק ה-`catch` הכללי, לחריגות שאף אחד מהבלוקים הספציפיים לא תפס. אם תשימו חריגה כללית וגבוהה מדי בהיררכיה בראש הרשימה, היא "תחביא" מאחוריה את כל בלוקי ה-`catch` הספציפיים שאחריה, כי הם פשוט לא יגיעו לרוץ אף פעם.

---

**checked מול unchecked exceptions**

עכשיו לניואנס הייחודי ביותר של Java בעולם הזה. Java מחלקת את כל עולם החריגות לשתי משפחות עיקריות.

בראש עץ הירושה של כל החריגות עומדת מחלקה בשם `Throwable` - כל מי שאפשר לזרוק אותו. ממנה יורשות שתי מחלקות עיקריות: `Error` ו-`Exception`. `Error` מתארת תקלות קריטיות שכנראה אין דרך אמיתית להתגבר עליהן - למשל `OutOfMemoryError`, כשהמערכת מנסה להקצות זיכרון ופשוט אין לה עוד זיכרון פנוי, או `ClassNotFoundError`, כשמנסים לטעון מחלקה שלא קיימת. `Exception`, לעומת זאת, מתארת תקלות שבדרך כלל כן אפשר להתגבר עליהן, או לפחות להמשיך הלאה איתן בצורה מסודרת.

מתחת ל-`Exception` יורשת מחלקה נוספת בשם `RuntimeException`. כל חריגה שיורשת (ישירות או בעקיפין) מ-`RuntimeException` נקראת unchecked exception - אפשר לזרוק אותה בחופשיות, אף אחד לא חייב לתפוס אותה, והקומפיילר לא יכריח אתכם לעטוף קריאה למתודה כזאת ב-`try`/`catch`. אם אף אחד לא תפס אותה, היא תמשיך לעלות במעלה ה-stack עד שמישהו יתפוס אותה, או עד שהיא תקריס את התוכנית.

לעומת זאת, כל חריגה שיורשת _ישירות_ מ-`Exception` (ולא דרך `RuntimeException`) נקראת checked exception. כאן הקומפיילר כן מתערב: אם מתודה מצהירה שהיא עלולה לזרוק checked exception, כל מי שקורא לה חייב לטפל בזה - לעטוף את הקריאה ב-`try`/`catch`, או להצהיר בעצמו שגם הוא עלול לזרוק את אותה חריגה הלאה. הרעיון מאחורי זה: כמפתח, לפעמים אני יודע שקוד מסוים עלול להיכשל בצורה שאני לא רוצה לאפשר "לטפל בין הכיסאות" - ואני רוצה להבטיח, כבר בזמן קומפילציה, שמי שמשתמש בקוד שלי מודע לסיכון ונותן לו התייחסות, גם אם אני לא יכול להבטיח איזה סוג טיפול הוא יבחר.

![[SCR-20260730-njpz.png]]

כדי להצהיר שמתודה עלולה לזרוק checked exception, משתמשים במילת המפתח `throws` (עם `s`, כדי להבדיל עם `throw`) בחתימת המתודה:

```java
public double divide() throws MyPersonalException {
    // ...
}
```

הסוגיה הזאת - checked מול unchecked - שנויה מאוד במחלוקת בקהילת ה-Java כבר משנות קיומה הראשונות, ושווה לחפש ולקרוא על כך.

---

**חריגות נפוצות שכדאי להכיר**

כמה חריגות סטנדרטיות שאתם תתקלו בהן המון, וכולן unchecked (`RuntimeException`):

`NullPointerException` - כשיש לכם רפרנס שמצביע ל-`null`, ואתם מנסים לבצע עליו פעולה (לקרוא למתודה, לגשת לשדה) בלי לדעת שהוא `null`. `ArrayIndexOutOfBoundsException` - כשיש לכם מערך בגודל מסוים ואתם פונים למקום שלא קיים בו (למשל מערך בגודל 10 ופנייה לאינדקס 11). `NumberFormatException` - כשאתם מנסים להמיר מחרוזת למספר, אבל המחרוזת בפועל אינה מספר תקין.

לעומתן, דוגמה לחריגה checked היא `IOException`, שנפגוש בהמשך כשנעבוד עם קבצים ותקשורת - עבודה עם דברים כמו `File` או `Socket`גוררת אחריה את הצורך לעטוף את הקריאות ב-`try`/`catch` בגלל זה בדיוק.

---

**מה יש בתוך כל exception**

לכל exception יש כמה דברים שמוגדרים לו מלמעלה, מ-`Throwable`. 

ראשית, `message` - הודעה מחרוזתית שמתארת את מהות התקלה, שאפשר לקבל דרך המתודה `getMessage()`. 

שנית, stack trace - רשימה של כל הקריאות שהובילו למקום שבו קרתה התקלה, כמו שכבר ראינו.

---

**throw ויצירת חריגות משלכם**

לפעמים אנחנו לא רק רוצים לתפוס חריגות מהמערכת - אנחנו רוצים גם להיות מסוגלים ליצור חריגות משלנו ולזרוק אותן בעצמנו, בעזרת מילת המפתח `throw`. פשוט יוצרים מופע של מחלקת חריגה (משלכם או מהמערכת) וזורקים אותו.

בואו נראה דוגמה מקיפה יותר לכל הרעיון הזה - checked מול unchecked, זריקת חריגות, ותפיסה שלהן - בעזרת דוגמה של סל קניות. יש מישהו שיוצא לקנות בשוק, ויש לו סל עם שתי מגבלות: הוא יכול להכיל מספר מקסימלי של פריטים, והוא יכול לשאת משקל מקסימלי. בנוסף, אי אפשר להכניס לסל את אותו הפריט פעמיים.

יש לנו מחלקת `Item` (פריט) פשוטה, עם מזהה ומשקל:

```java
public class Item {

    private String id;
    private int weight;

    public Item(String id, int weight) {
        this.id = id;
        this.weight = weight;
    }

    public String getId() {
        return id;
    }

    public int getWeight() {
        return weight;
    }
}
```

בחרתי למדל את שלושת סוגי התקלות שיכולים לקרות בסל בעזרת שלוש מחלקות חריגה ייעודיות, תחת חבילה (package) נפרדת - לא חובה, אבל נוח ומסודר. הראשונה, `BagIsFullException`, מתארת מצב שבו הסל כבר מלא (הגיע למספר הפריטים המקסימלי). החלטתי שהיא תהיה checked exception, כלומר תירש ישירות מ-`Exception`:

```java
public class BagIsFullException extends Exception {

    private final String EXCEPTION_MESSAGE = "The bag is full. it already contains " + Bag.TOTAL_ITEMS + " items.";

    public BagIsFullException() { }

    @Override
    public String getMessage() {
        return EXCEPTION_MESSAGE;
    }
}
```

השנייה, `BagIsToHeavyException`, מתארת מצב שבו הכנסת הפריט תגרום לסל להיות כבד מדי. גם היא checked, ובנוסף היא כבר מעט יותר מתוחכמת - היא מחזיקה בתוכה מידע נוסף (המשקל הנוכחי ומשקל הפריט החדש), מקבל אותו בקונסטרקטור, ומייצרת ממנו הודעה אינפורמטיבית באמצעות `String.format` (בדיוק כמו ה-`printf` המוכר משפות אחרות):

```java
public class BagIsToHeavyException extends Exception {

    private int currentSize;
    private int newItemWeight;

    private final String EXCEPTION_MESSAGE = "The current weight is %d and maximum allowed weight is " + Bag.MAXIMUM_WEIGHT + ". you are attempting to enter item with weight of %d.";

    public BagIsToHeavyException(int currentSize, int newItemWeight) {
        this.currentSize = currentSize;
        this.newItemWeight = newItemWeight;
    }

    public int getCurrentSize() {
        return currentSize;
    }

    @Override
    public String getMessage() {
        return String.format(EXCEPTION_MESSAGE, currentSize, newItemWeight);
    }
}
```

השלישית, `ItemAlreadyExistsException`, מתארת ניסיון להכניס פריט שכבר קיים בסל (לפי המזהה שלו). את זו בחרתי למדל דווקא כ-unchecked, כלומר יורשת מ-`RuntimeException`:

```java
public class ItemAlreadyExistsException extends RuntimeException {

    private String itemId;
    private final String EXCEPTION_MESSAGE = "Item %s already exists in the bag...";

    public ItemAlreadyExistsException(String itemId) {
        this.itemId = itemId;
    }

    public String getItemId() {
        return itemId;
    }

    @Override
    public String getMessage() {
        return String.format(EXCEPTION_MESSAGE, itemId);
    }
}
```

שימו לב שברוב המקרים אין הרבה לוגיקה בתוך מחלקת חריגה - בעיקר שדות שמחזיקים מידע רלוונטי, קונסטרקטור, ודריסה של `getMessage`שמרכיבה מהם הודעה אינפורמטיבית.

עכשיו למחלקת `Bag` עצמה, שמחזיקה מערך פריטים בגודל קבוע, ומטמיעה בתוכה את כל הבדיקות:

```java
public class Bag {

    public static final int TOTAL_ITEMS = 3;
    public static final int MAXIMUM_WEIGHT = 10;
    private Item[] items;
    private int pointer;

    public Bag() {
        items = new Item[TOTAL_ITEMS];
        pointer = 0;
    }

    public void addItem(Item item) throws BagIsToHeavyException, BagIsFullException {

        if (pointer == TOTAL_ITEMS) {
            throw new BagIsFullException();
        }

        int currentWeight = calcTotalWeight();
        if (currentWeight + item.getWeight() > MAXIMUM_WEIGHT) {
            throw new BagIsToHeavyException(currentWeight, item.getWeight());
        }

        if (existsAlready(item)) {
            throw new ItemAlreadyExistsException(item.getId());
        }

        items[pointer++] = item;
    }

    private int calcTotalWeight() {
        int sum = 0;
        for (int i=0; i<pointer; i++ ) {
            sum += items[i].getWeight();
        }
        return sum;
    }

    private boolean existsAlready(Item newItem) {
        boolean exists = false;
        for (int i=0; i<pointer; i++ ) {
            if (items[i].getId().equals(newItem.getId())) {
                exists = true;
                break;
            }
        }
        return exists;
    }

}
```

שימו לב לחתימה של `addItem`: `throws BagIsToHeavyException, BagIsFullException`. מכיוון ששתי החריגות האלה הן checked, הקומפיילר מחייב אותנו להצהיר עליהן בחתימת המתודה - כדי שכל מי שיקרא ל-`addItem` יֵדע וייאלץ לתת עליהן את הדעת. לעומת זאת `ItemAlreadyExistsException`, שהיא unchecked, לא חייבת להופיע בחתימה - אף שגם היא עלולה להיזרק מתוך המתודה.

בואו נראה שימוש בזה:

```java
public class Shopper {

    public static void main(String[] args) {
        Bag bag = new Bag();

        try {

            bag.addItem(new Item("Banana", 1));
            bag.addItem(new Item("Apple", 4));

            // this will fire BagIsToHeavyException:
            // bag.addItem(new Item("Tomato", 6));

            // this will fire unchecked exception of ItemAlreadyExistsException
            // we don't catch it so it will stop our main:
            // bag.addItem(new Item("Apple", 1));

            // this will fire BagIsFullException:
            // bag.addItem(new Item("Apricot", 5));
            // bag.addItem(new Item("Water Melon", 4));

        }
        catch (BagIsToHeavyException e) {
            System.out.println(e.getMessage());
        } catch (BagIsFullException e) {
            System.out.println(e.getMessage());
        }
    }

}
```

הכנסת בננה השוקלת 1 ותפוח השוקל 4 עוברת בשקט. אם ננסה להכניס אחריהן עגבנייה השוקלת 6, סך המשקל יעלה על 10 ונקבל `BagIsToHeavyException` - והקומפיילר כבר דואג לחייב אותנו לטפל בזה, כי `addItem` הצהירה על כך בחתימתה, וה-`try`/`catch` שלנו כאן אכן תופס אותה. אם ננסה להכניס שוב "Apple", נקבל `ItemAlreadyExistsException` - אבל מכיוון שהיא unchecked, הקומפיילר לא היה מחייב אותנו לתפוס אותה כלל, ואם נעשה זאת בלי `catch` מתאים, היא פשוט תעלה ותקריס את ה-`main`. ואם ננסה להכניס ארבעה פריטים לסל שמכיל מקסימום שלושה, נקבל `BagIsFullException`.

---

**כמה כללי אצבע לסיום**

לפני שנעבור הלאה, כמה דברים ששווה לזכור על עבודה עם חריגות. ראשית, חריגות הן מנגנון יקר יחסית להרצה, ולכן לא כדאי להשתמש בהן כאמצעי שליטה רגיל בזרימת התוכנית - רק במקומות שבהם באמת עלולה לקרות תקלה שאתם רוצים למדל ככזו. שנית, ברוב המקרים תעדיפו unchecked exceptions, ותשמרו checked exceptions רק למקרים שבהם באמת חשוב לכם להכריח את מי שקורא לקוד שלכם להתייחס לבעיה. שלישית, אם אתם כבר יוצרים חריגה משלכם, תוסיפו לה כמה שיותר מידע רלוונטי (כפי שראינו עם `BagIsToHeavyException`) - חריגה בלי שום מידע לא עוזרת לאף אחד. ולבסוף - אם כבר קיימת ב-Java חריגה סטנדרטית שמתארת בדיוק את המצב שלכם (למשל `ArrayIndexOutOfBoundsException`), עדיף להשתמש בה במקום להמציא מחדש חריגה משלכם עם אותה המשמעות בדיוק - זה גם יוצר שפה משותפת בין מתכנתים.
