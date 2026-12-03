---
publish: false
url: okhttp/102-cookies
---
# חלק 102: Cookies ושרשור בקשות

## רשימת האורחים: שרשור בקשות סינכרוניות

הדבר הבא שרציתי להראות כאן זה את ה-**Guest List**. זוכרים את הגסט ליסט? עלינו שם עם שני סרוולטים וכו'. אז בואו נראה גם את המשחק הזה.

הסיפור הוא כזה: יש לי שני URL-ים, אחד `guestslist` שמביא לי את רשימת האורחים, ואחד `guestslist/new` שמאפשר לי להכניס אורח חדש על ידי query parameter.

```java
String ADD_GUEST_RESOURCE = "/guestslist/new";
String GET_GUEST_RESOURCE = "/guestslist";

String[] guests = {"Avrum", "Menash", "Tikva"};
```

שימו לב כבר ל-flow שהופך להיות סביר, ושתתקלו בו במסגרת תרגיל 3: אוסף של בקשות שאתם צריכים לעשות כלפי חוץ, כלפי השרת שלכם, ואתם צריכים עכשיו לשרשר אותן אחת אחרי השנייה. אז מה שעשיתי, לקחתי את כל האורחים האלה, ולכל אחד מהם בניתי URL שיודע להוסיף אותו, הוספתי query parameter של האורח הרלוונטי, וכתבתי לכם שאני הולך לשלוח את ה-URL הזה. אז הנה יש לי כבר אינדיקציה איזה URL אני הולך להגיש.

```java
Arrays.stream(guests).forEach(guest -> {
    HttpUrl.Builder urlBuilder = HttpUrl.parse(BASE_URL + ADD_GUEST_RESOURCE).newBuilder();
    urlBuilder.addQueryParameter("guest", guest);
    String finalUrl = urlBuilder.build().toString();
    System.out.println("About to add guest " + guest + "(" + finalUrl + ")");

    Request request = new Request.Builder()
            .url(finalUrl)
            .put(RequestBody.create(new byte[]{}))
            .build();
    // ... execute it below
});
```

שימו לב שכאן ה-verb הוא `put`, ומכיוון שהמידע כולו יושב ב-query parameter ואין לי באמת body להעביר, אני מייצר body ריק לחלוטין מתוך מערך bytes ריק. ואז אני משגר את הבקשה — במקרה שלי בחרתי לעבוד **סינכרונית**, כלומר אני משגר את הלקוח הבא, את המוזמן הבא, רק אחרי שהמוזמן הקודם הסתיים:

```java
Call call = HTTP_CLIENT.newCall(request);

try {
    Response response = call.execute();
    System.out.println(response.body().string());
} catch (IOException e) {
    System.out.println("Error when adding guest " + guest + ". Exception: " + e.getMessage());
}
```

סיימתי את כל הלולאה הזאת, שיגרתי שלוש בקשות סינכרוניות, ואז אני מגיע לכאן ולוקח בעצם את כל רשימת האורחים ומציג כמובן גם את התוכן שלה:

```java
Request request = new Request.Builder()
        .url(BASE_URL + GET_GUEST_RESOURCE)
        .build();

Call call = HTTP_CLIENT.newCall(request);

try {
    Response response = call.execute();
    System.out.println(response.body().string());
} catch (IOException e) {
    System.out.println("Error when trying to get guests list. Exception: " + e.getMessage());
}
```

אם אני אריץ רגע אחד את החבר הזה, אנחנו נקבל — שימו לב — אני מקבל פה את ה-URL-ים שאני עומד להריץ להוספת רשימת האורחים, ואז אני אשכרה רואה מי האורחים שהתווספו, ובסוף ה-URL האחרון שאומר לי מי האורחים שנמצאים בשרת.

ושימו לב לנקודה יפה: השרת כבר מכיל אורחים. מה שאומר שאם אני הולך לפוסטמן וקורא לחבר הזה — זה היה ב-servlet context, store data, guest list — אז כמובן אני מקבל גם אותם. הרי בסוף אלה **שני קליינטים שונים שעובדים מול אותו שרת**. שרת תמיד משרת כמה קליינטים, וכל הקליינטים רואים כמובן את אותו המצב, את אותו המידע.

אנחנו מתחילים עם הדבר הזה להגיע ל-more of the same, ובסדר גמור — זו המטרה, המטרה היא להביא אתכם לשם.

## ניהול Cookies

בואו נראה מה עוד החבר הזה מציע לנו. **Cookies!** זוכרים cookies, נכון? אנחנו רוצים לבוא ולנהל פיסות מידע שהשרת מייצר ושולח לקליינט, והקליינט על כל פיסת מידע כזאת רוצה לשמור אותה, ואז כל בקשה שיוצאת מהקליינט עבור הדומיין של השרת צריכה להעמיס על גבה את ה-cookies האלה.

כשעבדנו עם פוסטמן קיבלנו את ההתנהגות הזאת חינם מנקסט. עכשיו אנחנו עובדים בעצמנו עם ה-OkHttp Client, ואנחנו צריכים להיות מסוגלים להבין איך או באיזה אופן הדבר הזה קורה.

אז OkHttp מאפשר לכם פשוט לייצר **אסטרטגיות שונות** להתמודדות עם ה-cookies האלה, ולהחדיר אותן בצורה של פלאגינים כאלה לתוך הקליינט עצמו. זאת אומרת, כשאתם בונים את הקליינט, אתם אומרים לו: "חבר, בעולם של cookies, תשתמש באובייקט הזה".

ומה בעצם התפקיד של האובייקט שיודע לנהל cookies? בגדול לנהל את שני התהליכים. קודם כל, מה קורה **בחזור**, כשקיבלתי response ויש עליו cookie? הקליינט צריך לקחת את ה-cookie הזה ולשמור אותו פר הדומיין של השרת. וזה מה שקורה **בהלוך**: אם אני פונה לדומיין X, אני צריך מישהו שידע לתת לי את כל ה-cookies שנצברו עבור X, להעמיס אותם על גבי ה-request ולשלוח אותו הלאה. אלה בגדול שני המקומות, שני המעברים שבהם אנחנו נוגעים ב-cookies.

```mermaid
flowchart LR
    R["Request going out"] -->|"loadForRequest(url)"| J["CookieJar"]
    J -->|"list of cookies"| R
    S["Response coming back"] -->|"saveFromResponse(url, cookies)"| J
```

כדי לאפשר לכם את הדבר הזה, ייצרו interface שנקרא **CookieJar**, ועל גבי ה-interface הזה יש בדיוק שתי מתודות:

```java
void saveFromResponse(HttpUrl httpUrl, List<Cookie> responseCookies);
List<Cookie> loadForRequest(HttpUrl httpUrl);
```

`saveFromResponse` — כמה אינפורמטיבי! זה המקום שבו ה-response חוזר, ואתם צריכים להוציא מה-response את ה-cookies אם נשמרו ולאחסן אותם, כך או אחרת, כפי שבא לכם. המתודה מביאה לכם את ה-URL כדי שתוכלו לחלץ ממנו את הדומיין, ואת ה-response cookies עצמן. שימו לב: מישהו כבר חילץ לכם את ה-cookies, לקח את ה-key-value pairs מתוך ה-response עצמו, בנה מהם אובייקט שנקרא `Cookie` — כמובן מבית היוצר של OkHttp — והביא לכם list של כל ה-cookies שיש על גבי ה-URL הזה. קחו את ה-list הזה, קחו את הדומיין מתוך ה-HttpUrl, ועשו איתו מה שאתם רוצים.

אגב, שום דבר לא מונע מכם להחליט שאתם רוצים לשמור את כל ה-cookies לא רק לפי הדומיין, לא רק לפי `localhost:8080`, אלא לשמור cookies per URL שלם. סתם, בלי. הנה יש לכם מלוא השליטה עכשיו בקליינט, מלוא השליטה להחליט איך לנהל את ה-cookies. זה אולי לא סטנדרטי, אבל אם אתם כותבים את זה — השליטה נמצאת בידיים שלכם.

המתודה השנייה, `loadForRequest`, זה ההלוך. כל פעם שה-client הולך להוציא בקשה החוצה, הוא הולך להעביר אותה דרך המתודה הזאת. שימו לב, אתם מקבלים את ה-URL, תוכלו לחלץ ממנו את הדומיין ומה שזה לא יהיה, ולהחזיר אליו בחזרה את רשימת ה-cookies שהייתם רוצים להעמיס על גבי ה-request.

הדרך להכניס את הפלאגין הזה עוברת דרך זה שאנחנו יכולים לבנות את ה-HTTP Client לא באמצעות קונסטרקטור פשוט, אלא — ועכשיו אנחנו מבינים שאנחנו יכולים לשתול עליו כל מיני מידעים שיעזרו לו להבין איך הוא עובד — באמצעות Builder:

```java
private final static OkHttpClient client =
        new OkHttpClient.Builder()
                .cookieJar(new SimpleCookieManager())
                .build();
```

ואז בתוך המימוש הזה ה-HTTP Client יעשה שירות הלוך וחזור באמצעות המתודות שנכתבו כאן. שימו לב, ה-CookieJar שאתם כותבים מוגדר **פעם אחת ברמת הקליינט**, לא פר בקשה.

אגב, OkHttp מגיע עם היכולת הזאת, אבל **לא מגיע עם שום מימוש default של CookieJar**. כלומר הם החליטו שב-default הם לא תומכים ב-cookies, שזו החלטה די מוזרה. רוב ה-HTTP Clients תומכים ב-cookies, זה סטנדרט בעולם של HTTP. הם מגיעים, מה שנקרא, מהמפעל, נטו נטו נטו, בלי תמיכה ב-cookies בכלל. אם אתם רוצים, אתם יכולים ללכת ולממש את ה-CookieJar הזה בעצמכם, או לקחת מימושים קיימים.

אז אני חיפשתי ומצאתי כל מיני מימושים שבאים ולוקחים ושומרים אותם בדאטהבייס, שולחים אותם לאיזשהו tier, לא משנה מה. אמרתי: חברים, אני צריך משהו in-memory, אני רוצה לשמור אותם בתוך איזשהו map כזה בפנים. לא מצאתי — אז כתבתי אחד לבד. בואו נראה אותו. **מתנה, ממני אליכם**, אתם יכולים להשתמש.

### המימוש: SimpleCookieManager

קודם כל, הנה האובייקט שייצרתי. שימו לב, מחלקה שלי, `implements CookieJar`. CookieJar כאמור זה ה-interface, עוד פעם, כתוב בקוטלין וכו' וכו', אבל בסוף interface עם שתי מתודות, ואני צריך לבוא ולדרוס את שתיהן.

```java
public class SimpleCookieManager implements CookieJar {

    private final static String CACHE_MANAGER_EXTRACT_PREFIX = "    [Cookie Manager] ---> ";
    private final static String CACHE_MANAGER_STORE_PREFIX = "    [Cookie Manager] <--- ";
    private final Map<String, Map<String, Cookie>> cookies = new HashMap<>();
    // ...
}
```

לגבי מבנה הנתונים: אפשר להניח שה-cookies שלי יהיו map מ-string, שהוא הדומיין, לאוסף של כל ה-cookies של הדומיין הזה. אבל רק בשביל הכיף, מכיוון שאני רוצה שתהיה לי יכולת לבוא ולאתר את ה-cookie ישירות לפי השם שלו, הכנסתי כ-store של ה-cookies map מהשם של ה-cookie אשכרה ל-cookie עצמו. אז קיבלתי map מ-string ל-map של string ל-Cookie. לא חובה לעבוד ככה, יכולתי לעבוד אחרת — בא לי, זה משרת אותי בצרכים שרציתי.

בואו נתחיל מ-`saveFromResponse`, המעמד שבו ה-cookie מגיע אליי פעם ראשונה:

```java
@Override
public void saveFromResponse(@NotNull HttpUrl httpUrl, @NotNull List<Cookie> responseCookies) {
    String host = httpUrl.host();
    synchronized (this) {
        Map<String, Cookie> cookiesMap = cookies.computeIfAbsent(host, key -> new HashMap<>());
        // ... see below
    }
}
```

שימו לב, אני לוקח מה-HttpUrl — כמובן שה-URL הוא לא סתם string שאני אתחיל לחתוך ממנו את הדומיין, אלא אובייקט שמתאר את ה-URL — וממנו אני יכול למשוך בקלות את ה-`host`.

ואז מה אני עושה? מכירים את זה שאתם צריכים לכתוב את הקוד הבא: בפעם הראשונה בכלל לא קיים הדומיין הזה, אז אם זו הפעם הראשונה יחזור לי null, ואז אם חוזר null אני מבין שאני צריך לייצר פעם אחת את ה-map הפנימי, לשתול אותו, ואז לקחת את ה-map הפנימי ולהוסיף לו את האיבר הראשון. ומהפעם השנייה והלאה, ה-map כבר קיים אצלי ביד ואני יכול רק להוסיף לו.

כדי לחסוך את כל התיאור המילולי הזה, יש מתודה על גבי Map שנקראת **`computeIfAbsent`**. והיא אומרת את הדבר הבא: בגדול היא עושה `get`, אבל היא אומרת לכם — אם האיבר לא קיים, תגיד לי איך לייצר אותו. אתם שולחים לה את ה-key שהייתם רוצים לשלוף, והיא מתנהגת כמו `get`, אבל במידה והוא לא קיים, אתם שולחים לה פונקציה שיודעת לקבל בכניסה את ה-key — אולי אתם צריכים אותו — והפלט שלה זה ה-value שיישתל ב-map. היא תקרא לפונקציה הזאת רק במידה וזאת הפעם הראשונה וה-key לא נמצא. הפונקציה במקרה שלי רק מייצרת את ה-map הפנימי, שימו לב שאין לי מה לעשות עם ה-key, זו פשוט החתימה. כך או אחרת, מ-`computeIfAbsent` תמיד חוזר לי ה-map הפנימי, בין אם היה שם קודם ובין אם זו הפעם הראשונה שהוא נוצר. מתודה אחת שיודעת לעשות בשבילי את כל הקסם שהייתי צריך לכתוב מבחוץ.

> [!פלאשבקים מגיא רונן] ב-C# יש לכם בדיוק את המקבילה: `ConcurrentDictionary.GetOrAdd(key, k => new ...)`, ובגרסאות החדשות גם `CollectionsMarshal.GetValueRefOrAddDefault`. הרעיון זהה לחלוטין — "תן לי את הערך, ואם אין כזה, הנה פונקציה שיודעת לייצר אותו" — ובשני העולמות זה חוסך את הקוד המשעמם של בדיקת null, יצירה, והכנסה.

ואז לקחתי את המתודה הזאת, ושימו לב מה אני עושה: קיבלתי כאן כמובן גם את כל ה-cookies שהיו על גבי ה-response, ואני עובר על כל אחד אחד אחרי השני:

```java
responseCookies
        .stream()
        // I have the freedom to choose not to accept changes in an existing cookie
        .filter(cookie -> !cookiesMap.containsKey(cookie.name()))
        .forEach(cookie -> {
            System.out.println(CACHE_MANAGER_STORE_PREFIX + "Storing cookie ["
                    + cookie.name() + "] = [" + cookie.value() + "]");
            cookiesMap.put(cookie.name(), cookie);
        });
```

אני כותב את האובייקט הזה, מה שנקרא — האחריות שלי. בא לי, החלטתי שאם יש cookie שכבר קיים, אני נשאר עם המקורי. זו לא בהכרח ההתנהגות הדיפולטית של השפה או של הפרוטוקול, אבל בא לי. כלומר, אם העברתם את אותו cookie שוב ושוב, אני נשאר עם המקורי. שימו לב, אני מסנן פה ובודק שה-map הפנימי לא מכיל את השם, ורק אז אני מכניס. כלומר, רק cookies חדשים אני רוצה לקחת.

זו בדיוק הסיבה שרציתי לעבוד בפנים עם map פנימי, רק כדי שאני אוכל לשאול את ה-`containsKey` בזול. ואני אומר לכם שלא מעניין אותי performance, וזה נכון, אבל זה צורב לי בלב לעשות `contains` על list. אז בלאזני, עם map ו-set, ומי שההערה מכוונת אליו — יודע. מה לעשות.

עכשיו איך אני עושה את ה-get? כל בקשה שיוצאת החוצה דרך ה-HTTP Client הולכת לעבור עכשיו במתודה הזאת:

```java
@NotNull
@Override
public List<Cookie> loadForRequest(@NotNull HttpUrl httpUrl) {
    String host = httpUrl.host();
    System.out.print(CACHE_MANAGER_EXTRACT_PREFIX + "Fetching cookies for domain: [" + host + "]...");
    List<Cookie> cookiesPerDomain = Collections.emptyList();
    synchronized (this) {
        if (cookies.containsKey(host)) {
            cookiesPerDomain = new ArrayList<>(cookies.get(host).values());
        }
    }
    System.out.println(" Total of " + cookiesPerDomain.size() + " cookie(s) will be loaded !");
    return cookiesPerDomain;
}
```

מה אנחנו עושים? מושכים מה-URL את ה-host, כי אנחנו רוצים לדעת מי הדומיין, ואז הולכים ל-map שלנו ושואלים: האם יש לך cookies עבור הדומיין הזה? אם התשובה היא כן, אז הולכים ולוקחים `cookies.get(host)`, מקבלים את ה-map הפנימי — מזכיר לכם, ה-map הפנימי הוא מהשם ל-value — מעניין אותי רק ה-value, וה-values זה אוסף ה-cookies. לוקח את ה-values, שותל אותם בתוך list, ומחזיר את המידע הזה החוצה.

ורגע לפני, אני מדפיס פה מי כל ה-cookies שאני מחזיר החוצה. ככה, כל בקשה שעוברת בהלוך אומרת מי ה-cookies, וכל בקשה שחוזרת בחזור אומרת מי ה-cookies שנצברו עכשיו. זה נותן 100% שליטה והבנה על האינטרנלס של הדבר הזה.

### למה יש כאן synchronized?

בואו נראה רגע אחד סוגיה מעניינת, אני מניח שאולי קפצה לעין לחלקכם. למה שתלתי פה `synchronized` בתוך ההלוך, ויש פה גם `synchronized`בחזור?

יש פה שתי פיסות קוד שהולכים לבלות בהן threads שונים ומשונים — בוודאי אם אני עובד אסינכרונית, כמובן ה-threads של ה-thread pool. ושתי פיסות הקוד האלה פונות ל**מבנה נתונים משותף**, הוא ה-map שבו שמרתי את כל המידעים. אחת הולכת להוסיף, אחת הולכת לקרוא, ויכול להיות שבמקביל יעשו את כל הדבר הזה — יום שלישי הארור, במיוחד כשעובדים אסינכרונית.

ושימו לב גם כמה אני מתקמצן. יכולתי לבוא בקלות ולהגיד "נו, יאללה, אני עושה את זה על גוף המתודה", אבל אני מתקמצן ב-synchronized. `synchronized` על גוף המתודה מסנכרן לי את כל ה-body. תשמעו, השורה של ההדפסה לא צריכה synchronized. אז הנה, אני מוציא אותה אפילו מחוץ לבלוק, היא לא עוברת synchronized, אני מסנכרן רק כאן. וזה בא לידי ביטוי אפילו יותר בחזור — כל השיט הזה של ההדפסות לא צריך synchronized.

בואו תשאפו להביא את ה-synchronized שלכם למינימום האפשרי. זוכרים כמה זה יקר? זה מה שנקרא blocker למקביליות, הוא גורע מהמקביליות. כמה שפחות synchronized. יש מקומות שחייבים, אין ברירה, אבל כמה שפחות. זה צריך to keep in the back of your mind.

> [!לסיכום] `CookieJar` הוא interface עם שתי מתודות בלבד: אחת נקראת בכל בקשה יוצאת ומחזירה את ה-cookies שצריך להעמיס, ואחת נקראת בכל תשובה נכנסת ומקבלת את ה-cookies שהשרת שלח. OkHttp לא מגיע עם מימוש default, אז או שאתם מממשים בעצמכם, או שאתם לוקחים מימוש מוכן. את המימוש מחברים לקליינט פעם אחת, דרך ה-Builder, ומכאן זה שקוף לחלוטין.

### הדמו בפועל

הלכתי לדוגמה של הסקר, זוכרים את הסקר שאני מצביע בו וכולי? כרגע אני רק רוצה לשחק את החוויה של ה-cookies. לקחתי פה את הקליינט שלי, והפעם אני מייצר אותו בצורה אחרת — לא עם הקונסטרקטור הפשוט, אלא קראתי ל-`Builder`, ונתתי לו `cookieJar` עם מופע של ה-CookieJar שאני כתבתי.

```java
private final static String POLL_RESOURCE = "/poll-cookie";
//private static String POLL_RESOURCE = "/poll-session";

public static void main(String[] args) throws IOException {
    showPoll();
    voteFor("John");
    showPoll();
    voteFor("John");
}
```

ומה שאני הולך לעשות פה זה להציג את הסקר, ואז להצביע ל-John, ואז להציג את הסקר שוב — ואני מצפה לראות ש-John קיבל הצבעה — ואז להיות ישראלי ולנסות להצביע לו שוב.

```java
private static void showPoll() throws IOException {
    System.out.println("Requesting to see the POOL...");
    Request request = new Request.Builder()
            .url(BASE_URL + POLL_RESOURCE)
            .build();

    Call call = client.newCall(request);
    Response response = call.execute();

    System.out.println("Response:");
    System.out.println(response.body().string());
}
```

```java
private static void voteFor(String name) throws IOException {
    System.out.println("Voting for " + name + "...");
    HttpUrl.Builder urlBuilder = HttpUrl.parse(BASE_URL + POLL_RESOURCE).newBuilder();
    urlBuilder.addQueryParameter("choice", name);
    String finalUrl = urlBuilder.build().toString();

    Request request = new Request.Builder()
            .url(finalUrl)
            .build();

    Call call = client.newCall(request);
    Response response = call.execute();

    System.out.println("Response:");
    System.out.println(response.body().string());
}
```

ועכשיו בואו נעקוב אחרי הפלט. פעם ראשונה — ההדפסות יוצאות מה-cookie manager הזה, ומיד הוא אומר: "אני הולך לשלוף את כל ה-cookies עבור הדומיין הזה, שזה localhost". פעם ראשונה, אין לי שום cookie, אז total 0 cookies. תראו כמה מידע אני מקבל. ואז שיגרתי את הבקשה, הנה ה-response, ואני רואה שלא הצבעתי, ושהוא מזמין אותי להצביע.

ואז אני הולך ומשגר את הבקשה, "Voting for John". שימו לב, בהלוך הוא הולך לקחת cookies: "Fetching cookies for domain localhost" — עוד פעם, פעם ראשונה, עדיין אין cookies. אבל אז התשובה חוזרת. וכשהתשובה חוזרת אנחנו מגיעים למתודה השנייה, `saveFromResponse`, ורואים "Storing cookie = John". עכשיו זה כבר אצלי in-memory, ואני מחזיר את ה-response, בלה בלה בלה.

ואז אני הולך, עוד פעם מבקש לראות את הסקר, ועכשיו שימו לב: "Fetching cookies for domain localhost" — וכבר יש לנו את ה-cookie של John. עכשיו כבר יש לי cookie אחד בדיוק, וזה ה-cookie שיועמס על גבי הבקשה. ואז עוד פעם אני הולך לעשות "Voting for John", וכמובן פה עוד פעם נעמיס את אותו ה-cookie, ולכן אני הולך להיכשל בהצבעה הכפולה. אז זה בדיוק הסיפור שראינו בזמנו בפוסטמן, רק שהפעם הכל שקוף לנו לגמרי.

שימו לב לחוויה הזאת: מבחינת הגישה של OkHttp, הם עשו כמה דברים בסדר. הם הסתירו מכם את ההתממשקות של ה-cookie על גבי ה-request. הם אמרו לכם: רק בואו תגידו מה אתם רוצים לעשות בהלוך, תנו לי את רשימת ה-cookies, ואנחנו נדאג להעמיס אותם על גבי ה-request. הם לא העמיסו עליכם את העובדה שכשמייצרים request אתם צריכים לקחת את ה-cookies ולהעמיס אותם בעצמכם.

זאת אומרת, תראו איזו חוויה זו כשמישהו כותב קוד ויודע שאחרים ישתמשו בקוד שלו. זו דוגמה חיובית לאיך הוא צריך לחשוב על מי שמשתמש בקוד שלו, ולייצר לו **מינימום עבודה** — שזה אומר מינימום פוטנציאל לטעויות, ומינימום דברים לדבג. וזה בניגוד ל-shutdown של ה-HTTP Client שהם עשו, שכתוב בצורה מחורבנת לחלוטין ומטיל עליכם המון עבודה. דרך הדבר הזה אנחנו גם רואים כל מיני trade-offs בעבודה עם third parties.
