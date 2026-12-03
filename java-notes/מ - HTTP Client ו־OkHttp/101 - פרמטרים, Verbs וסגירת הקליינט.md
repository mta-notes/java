---
publish: false
url: okhttp/101-requests
---
# חלק 101: פרמטרים, Verbs וסגירת הקליינט

## Query Parameters

בואו נדבר רגע אחד על **Query Parameters**. זוכרים, זו היכולת שלי בעצם לאסוף כל מיני מידעים בצד הקליינט, ולהעביר אותם לצד השרת שידע לעשות איתם משהו.

דבר ראשון, כמו שאתם זוכרים, query parameters בסך הכל מופיעים על גבי ה-URL אחרי סימן השאלה. פשוט מאוד, שום דבר לא מונע ממני, כשאני נותן את ה-URL ל-Request, פשוט להכיל עליו את ה-query parameters. הנה סימן שאלה, `name=menash`, ואז אני מייצר URL, וזהו, זה עובד:

```java
// the simplest option: just write the query parameters into the URL yourself
String finalUrl = "http://localhost:8080/hello/greeter?Name=Menash";
```

אממה, ברגע שיהיו לכם הרבה מאוד query parameters, וברגע שאולי הערכים שלהם אגורים בתוך משתנים אחרים, ואולי השמות שלהם נמצאים בתוך קונסטנטות אחרות, אתם עלולים למצוא את עצמכם עם סטרינג ועוד גרשיים, ועוד השם של המשתנה, ועוד סימן שווה, ועוד — וזה נהיה מעצבן. אנחנו רוצים דרך נעימה יותר לבוא ולתאר מיהו ה-query parameter, ואז בעצם אנחנו יכולים לראות שעוד פעם OkHttp מציע לנו את הגישה הבאה.

על גבי המחלקה `HttpUrl` יש מתודה שנקראת `parse`, ונותנים לה את ה-URL הראשוני בלי ה-query parameters. קוראים למתודה `newBuilder`— והנה, שוב, יש לכם Builder. על גבי ה-Builder אתם יכולים לקרוא למתודה הנחמדה `addQueryParameter`, שמקבלת key ו-value, שניהם strings. ואז, גם אם הם אגורים במשתנים, הרבה יותר נעים לקרוא קוד כזה מאשר string ועוד string ועוד string — פשוט הרבה יותר נעים, והרבה פחות שגיאות. סיימתי את כל העבודה, קורא ל-`build().toString()`, ואופה, יש לי את ה-URL הסופי.

```java
// build a URL using the HttpUrl.Builder
HttpUrl.Builder urlBuilder = HttpUrl.parse(BASE_URL + "/hello/greeter").newBuilder();
urlBuilder.addQueryParameter("Name", "Tiki Pur");
String finalUrl = urlBuilder.build().toString();
```

שימו לב שה-`HttpUrl.Builder` לא עושה שום דבר מעבר לעזור לי לבנות את ה-URL. יכולתי לבנות אותו בעצמי, זה פשוט הרבה יותר נעים.

והנה הדוגמה השלמה. אתם זוכרים שבפוסטמן גם עשינו `hello/greeter` והגשנו איזשהו שם, ואז הוא אומר `hello` לשם שהגשנו:

```java
System.out.println("About to invoke URL: [" + finalUrl + "]");
Request request = new Request.Builder()
        .url(finalUrl)
        .build();

Call call = HTTP_CLIENT.newCall(request);

call.enqueue(new Callback() {
    public void onResponse(Call call, Response response) throws IOException {
        System.out.println("Response:");
        System.out.println(response.body().string());
    }

    public void onFailure(Call call, IOException e) {
        System.out.println("Oopsy... something went wrong..." + e.getMessage());
    }
});

System.out.println("Main is done...");
```

## מחלקת ה-Configuration: הקליינט צריך להיות אחד

שימו לב, החל מהשלב הזה כבר ייצרתי מופע אחד קבוע של ה-HTTP Client. ב-OkHttp המטרה היא **שיהיה instance אחד ויחיד** של הקליינט, שילווה את כל האפליקציה. המטרה שלכם היא לא לייצר instance per קריאה. פר קריאה אתם מייצרים אובייקט שנקרא Call, אבל הקליינט צריך להיות קיים פעם אחת.

ולכן מה שעשיתי כאן: לקחתי איזשהו קובץ מחלקה שקראתי לה `Configuration`, ומימשתי את המשתנה `HTTP_CLIENT` כ-`public final static` על גבי המחלקה הזאת.

```java
public class Configuration {
    public final static String BASE_URL = "http://localhost:8080";
    public final static OkHttpClient HTTP_CLIENT = new OkHttpClient();
    public final static String LINE_SEPARATOR = System.getProperty("line.separator");
}
```

וזה המקום לבוא ולהגיד: מה לעזאזל? מה אתה שם static? קורס שלם אני חופר לכם להימנע מ-static, זה דגל אדום, ועכשיו אני שם את החבר הזה static? ביג נו-נו.

התשובה היא: **אל תיקחו שבוי את מה שאומרים לכם כל הזמן**. אפילו קצת סרקזם. ה-HTTP Client הזה, בהגדרה, קיים פעם אחת. בהגדרה אני רוצה וצריך גישה אליו מכל מקום לכל מקום, הוא אובייקט utility, ואני לא רוצה לייצר ממנו יותר ממופע אחד — ולכן זה מועמד קלאסי לשבת כ-`public static`. יש פאטרנים אחרים, אפשר, במקרה הזה שכנעתי את עצמי שזה good enough. אבל שימו לב: **ב-default אני מתחיל מלא**. פשוט פה שכנעתי את עצמי. וזה בעיקר מה שאני רוצה להעביר לכם — להתחיל מ"לא", עד שתשכנעו את עצמכם אחרת.

באותה הזדמנות, שימו לב שמכאן והלאה בדוגמאות ה-callbacks שלי הופכים להיות כל פעם אותו הדבר. אז במקום לכתוב כל פעם את אותו אחד, ייצרתי פעם אחת את החבר הזה, גם הוא static, גם הוא יושב על גבי Configuration, כי זה ה-callback הפשוט בעולם: במקרה של תקלה אומר "אופס", ובמקרה של הצלחה מדפיס לי את ה-body.

```java
public static Callback SIMPLE_CALLBACK = new Callback() {
    @Override
    public void onFailure(@NotNull Call call, @NotNull IOException e) {
        System.out.println("Ooops... something went wrong... error: " + e.getMessage());
    }

    @Override
    public void onResponse(@NotNull Call call, @NotNull Response response) throws IOException {
        System.out.println("Response:");
        System.out.println(response.body().string());
    }
};
```

בדרך כלל מה-response רוב הזמן מה שאתם רוצים לעשות זה רק לקבל את ה-body וממנו את ה-`string()` שלו. אתם מעוניינים ב-body. כמעט אף פעם לא יהיה לכם מה לעשות עם ה-headers, גם במסגרת התרגיל וגם תכל'ס במציאות בחוץ.

> [!הרחבה משעממת] ה-`@NotNull` שאתם רואים שם — האנוטציה הזאת, אם אני לא טועה, מגיעה מ-IntelliJ, כלומר מהחבר'ה של JetBrains, ולא מג'אווה עצמה. היא בסך הכל רמז לזה שהפרמטר הזה **לעולם לא יהיה null**. זאת אומרת, הם דואגים שהוא תמיד יכיל משהו, אבל סתם רמז למפתח. לחלופין יש אנוטציה שנקראת `@Nullable`, שאומרת "היי, זה יכול להיות null, כשאתה כותב קוד תשים לב, תדע שזה יכול להיות null, תכתוב קוד בהתאם". אלה סתם רמזים, לא משהו שמשפיע על ההרצה.

## מחשבון: GET פשוט עם כמה פרמטרים

בואו נשחק את המשחק של המחשבון, שזוכרים, קיבל `x1`, `x2` ו-`operation`. אני מתחיל פה ב-Simple Get. ה-Simple Get שלי כאמור מעביר `x1`ו-`x2`, ואתם יכולים לראות שכשיש יותר משני משתנים אני בונה אותם עם ה-URL builder הנחמד הזה.

```java
String RESOURCE = "/input/calc";
HttpUrl.Builder urlBuilder = HttpUrl.parse(BASE_URL + RESOURCE).newBuilder();
urlBuilder.addQueryParameter("x1", "5");
urlBuilder.addQueryParameter("x2", "7");
String finalUrl = urlBuilder.build().toString();
System.out.println("About to invoke URL: [" + finalUrl + "]");
```

עכשיו, רק בשביל הכיף, אני מתחיל לבוא ולהגיד לכם מיהם כל ה-URL-ים שאני הולך להגיש. אני הולך להגיש עכשיו הרבה URL-ים, אז בואו נדפיס אותם, שיהיה לנו ברור מה קרה פה ולא איזה משהו שנסתר מאחורי הקלעים.

```java
Request request = new Request.Builder()
        .url(finalUrl)
        .build();

Call call = HTTP_CLIENT.newCall(request);

call.enqueue(SIMPLE_CALLBACK);

System.out.println("Main is done...");
```

אותו טריק, ואתם יכולים לנחש: נקבל פה כמובן את התוצאה של 5 ועוד 7. וזה לפחות סוגר לי את הפינה — הנה, שימו לב, כבר נחמד שאני יודע לבוא ולהגיד לכם מהו ה-URL שאני מריץ, אתם יכולים לראות גם שהוא נבנה כמובן בצורה נכונה, ואני מקבל את התשובה כמצופה.

## HTTP Verbs ו-Request Body

בואו נראה רגע אחד מה קורה אם אני רוצה לעבוד עם POST. אבל לפני זה, כמה מילים על verbs בכלל.

ה-default של OkHttp הוא **GET** אוטומטית, לפי ה-URL. אם אתם רוצים רק GET, קחו את זה כמו שזה וסגרו את הפינה. אבל אם אני רוצה לבוא ולהתקין את ה-verb, אז אני עושה את זה על גבי אובייקט ה-Request — או ליתר דיוק על גבי ה-Builder של ה-Request, שיודע לבנות requests. בין היתר יש לי מתודה שבה אני יכול להפעיל כל אחד מה-verbs.

נגיד אם אני אומר PUT, יכול להיות שחלק מה-requests צריכים לקבל איזשהו body. GET לא מקבל body, זה היה קל. אבל אם אני אומר PUT או POST, אני רוצה להעביר לו איזשהו body, אז יש לי גם אובייקט שנקרא `RequestBody`, ועליו יש מתודות שמאפשרות לי לייצר את ה-body השונה. שוב, מה זה ה-body? אוסף של מידעים שאני רוצה להעביר.

שימו לב, כל העבודה כאן נעשית עם הקונספט של **להסתיר מכם איך בונים את האובייקטים**. אף אחד לא בונה את הדבר הזה שנקרא RequestBody עם `new RequestBody`. כמה שאפשר להסתיר מכם ולהשאיר לספרייה את מנעד התמרון ואת החופש להחליט על מבנים שונים, משתנים וכן הלאה. כשאתם תעבדו מול API-ים מסודרים, זה בדרך כלל יהיה אופן העבודה שתראו.

אז זוכרים שהגישה השנייה של המחשבון הייתה לקרוא ב-POST ל-resource שנקרא `full-calc`, ואז אתה צריך להביא לו body. בין היתר אתה יכול להביא `operation=` ואני יכול לפלוט את תוצאת החשבון. אז ייצרתי פה את ה-body עצמו. שימו לב, זה רק string פשוט לכל עניין ודבר, בדיוק כמו שכתבנו אותו בזמנו בפוסטמן:

```java
String RESOURCE = "/input/full-calc";

String body = "x1=5" + LINE_SEPARATOR +
              "x2=7" + LINE_SEPARATOR +
              "operation=PLUS";
```

ואז `Request.Builder`, נותנים URL, והפעם אני רוצה לבצע מתודה של `post`. ושימו לב, `post` מצפה לקבל משהו שנקרא `RequestBody`. אני לא רוצה להטריח אתכם להבין איך נראה קונסטרקטור של RequestBody, אני לא רוצה לעשות לכם coupling, ולכן אני עובד עם איזושהי מתודה סטטית שיודעת לייצר את החבר שלי: `RequestBody.create`, שמצפה לקבל בשורה תחתונה מהו התוכן של ה-body.

```java
Request request = new Request.Builder()
        .url(BASE_URL + RESOURCE)
       // .addHeader("Content-Type", "text/plain")
        .post(RequestBody.create(body.getBytes()))
        .build();

Call call = HTTP_CLIENT.newCall(request);

call.enqueue(SIMPLE_CALLBACK);
```

שימו לב שהיא יכולה לקבל גם **מערך של bytes**. אז גם אם יש לכם body טקסטואלי — ורוב הזמן, אגב, ובוודאי במסגרת התרגיל, יהיה לכם רק body טקסטואלי להביא — כל string אתם יכולים להפוך אותו לאוסף של bytes: יש על String מתודה שנקראת `getBytes` שמביאה לכם את הסטרינג הזה פשוט כ-bytes. אתם שולחים את ה-bytes האלה ל-RequestBody ומקבלים body שמכיל את התוכן הזה. הוא מכיל גם צורות אחרות, ואנחנו נראה ונתקל לפחות באחת מהן בהמשך, אבל בגדול זה הסיפור.

## איך סוגרים את ה-HTTP Client?

עכשיו בואו נראה איך טיפלתי בקטע שהתוכנית לא נסגרת. הלכתי, חקרתי, חפרתי, ומצאתי שעל גבי ה-OkHttpClient יש להם מתודה שמאפשרת לכם בצורה יזומה לבוא ולהגיד: "חברים, סיימתי את התוכנית, לא idle ולא שמידל, לא רוצה שתיתן לי שום שירות, הסתיימה התוכנית. אני רוצה לבוא ולסגור אותך בצורה מפורשת".

שימו לב, אני עושה כאן `enqueue`, כלומר אסינכרוני, אז אוטומטית ה-thread שלי ממשיך הלאה, ולכאורה בלי שום קשר הייתי כותב `Main is Done`. אבל הפעם מה שעשיתי, רק בשביל הכיף, זה את הדבר הבא: הרמתי thread חדש שכל התפקיד שלו הוא לישון פרק זמן מסוים, כאילו לתת שהות ל-request-response הזה לחזור, ואז אוטומטית לבוא ולסגור את ה-HTTP Client.

```java
new Thread(() -> {
    try {
        Thread.sleep(3000);
    } catch (InterruptedException e) {
        e.printStackTrace();
    }
    System.out.println("Shutting down HTTP CLIENT");
    HTTP_CLIENT.dispatcher().executorService().shutdown();
    HTTP_CLIENT.connectionPool().evictAll();
}).start();

System.out.println("Main is done...");
```

אז הוא ישן שלוש שניות, ואז הוא מתעורר ואומר לכם: אוקיי, אני הולך לסגור את ה-HTTP Client. והדרך לסגור את ה-HTTP Client עוברת דרך שתי השורות האלה: `HTTP_CLIENT.dispatcher().executorService().shutdown()` וגם `HTTP_CLIENT.connectionPool().evictAll()`.

מה אתם חושבים על זה, כצרכנים של third parties? **מגעיל** — זו התחושה הנכונה. מגעיל טילים. קודם כל, `ExecutorService` זה thread pool. מי שלא זוכר, זה המימוש של thread pool בג'אווה. אז למה לעזאזל מגיע OkHttpClient ואשכרה חושף לי את הבפנוכו שלו, נותן לי מבחוץ גישה ל-ExecutorService? זה כאילו האינטרנל של האינטרנל של ה-OkHttpClient, והוא חושף אותו כלפי חוץ. כל אחד עכשיו יכול לבוא ולקחת את ה-thread pool הזה ולהתעלל בו ולעשות איתו מה שהוא רוצה. מצוין, לא נעים בכלל.

איך הייתה הדרך הנכונה, אגב, לכתוב את הדבר הזה, מבלי לחשוף את ה-ExecutorService כלפי חוץ? בדיוק — **תן לי מתודת shutdown**שעושה בפנים את כל הבפנוכו. מה אתה חושף כלפי חוץ כביסה מלוכלכת?

ושתיים, מסתבר שאתם צריכים לקרוא גם ל-`connectionPool().evictAll()`. למה אתם עושים לי סגירה מורכבת משתי מתודות? למה מראש לשים מכשול בפני עיוור? עכשיו אני שכחתי לקרוא למתודה האחת, לא קראתי את החלק הזה בדוקומנטציה, לא זכרתי אותו. למה לא לעשות מתודה אחת של shutdown שתסגור באינטרנל את כל מה שאתם צריכים, בלי לחשוף החוצה, בלי לבקש ממני לבצע שתי קריאות?

אז יש להם אולי סיבה מאחורי הקלעים, למה וכולי, אבל אותי לפחות זה לא שכנע. אני מקבל את זה ועובד עם הספרייה הזאת בידיעה שככה היא עובדת, אבל אני מתחיל להיות ביקורתי. **אל תיקחו כמובן מאליו שכל third party שמישהו כתב הוא קדוש.** תהיו מאוד ביקורתיים, מאוד סקפטיים לגבי מה שהם כתבו, ותגיעו עם הבנה — אם זה טוב לי, אם זה רע לי, אם זה הגיוני לי. זה מבחינתי code smell, זה design גרוע בחוויה שלי. אולי יש להם סיבה מעניינת מאחורי הקלעים, אבל לי זה מגעיל.

עכשיו אם אני אריץ את הדבר הזה, אנחנו נספור שלוש שניות אחרי קבלת התשובה, ואז — שלוש, והפרוססס נגמר. כי יש thread אחר בצד שכל מה שעשה זה את ה-shutdown הזה. אז הנה, יש גם ל-HTTP Client דרך לסגור אותו.

אגב, במסגרת תרגיל 3 שלכם יהיו לכם שני קליינטים, וכל אחד מהם יחזיק מופע של HTTP Client. מטבע הדברים, המופע הזה צריך להיות חי וקיים לאורך כל חיי האפליקציה, והמקום שבו אתם רוצים לסגור את המופע הוא כשמישהו עושה לכם X, כלומר אשכרה סוגר את האפליקציה. בין היתר אתם רוצים גם לסגור את ה-threads שעלו כחלק מהפרוססס. הם אמנם מקבלים את זה חינם מנקסט, כי הפרוססס מת, אבל היה יפה יותר לסגור את זה בצורה מסודרת במעמד סגירת האפליקציה.
