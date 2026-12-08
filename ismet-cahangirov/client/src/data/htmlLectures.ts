export type HtmlLecture = {
  introduction: string
  sections: {
    title: string
    content: string
    example?: string
  }[]
  takeaway: string
}

export const htmlLectures: Record<string, HtmlLecture> = {
  'github-git-basics': {
    introduction: 'Təsəvvür et ki, layihənin hər mərhələsini yadda saxlamaq, səhv olanda əvvəlki işlək versiyaya qayıtmaq və komanda ilə paylaşmaq istəyirsən. Git bu tarixçəni idarə edir; GitHub isə repository-ni internetdə saxlayıb başqaları ilə bölüşməyə kömək edir.',
    sections: [
      {
        title: '1. Repository və ilkin hazırlıq',
        content: 'Repository layihənin faylları və dəyişiklik tarixçəsinin birlikdə saxlandığı yerdir. Layihə qovluğunda git init işlədərək lokal repository yaradırsan. Git commit-lərdə müəllifi göstərmək üçün ad və email məlumatını bir dəfə konfiqurasiya et.',
        example: 'git init\ngit config --global user.name "Ad Soyad"\ngit config --global user.email "email@example.com"',
      },
      {
        title: '2. Dəyişiklikdən commit-ə',
        content: 'Git işini üç mərhələdə düşün: faylları redaktə et, seçdiklərini staging sahəsinə əlavə et, sonra commit yarat. git status cari vəziyyəti göstərir, git diff isə hələ stage olunmamış dəyişiklikləri sətir-sətir müqayisə edir. Kiçik və aydın commit-lər tarixçəni anlamağı asanlaşdırır.',
        example: 'git status\ngit diff\ngit add index.html\ngit commit -m "Add page structure"\ngit log',
      },
      {
        title: '3. GitHub-a qoşulmaq və paylaşmaq',
        content: 'GitHub-da repository yaratdıqdan sonra onun ünvanını origin adı ilə lokal layihəyə qoş. Əsas budağın adını main et və ilk push zamanı upstream əlaqəsini qur. Sonrakı push və pull əmrləri dəyişiklikləri göndərir və uzaqdan yeniləmələri gətirir.',
        example: 'git remote add origin <repository-url>\ngit branch -M main\ngit push -u origin main\ngit pull',
      },
      {
        title: '4. Branch, fetch və stash',
        content: 'Yeni xüsusiyyəti əsas işdən ayırmaq üçün branch yarat və ona keç. git fetch yenilikləri endirir, amma cari branch-ə birləşdirmir; git pull isə endirib birləşdirir. Yarımçıq işi qısa müddətlik kənara qoymaq üçün stash, geri gətirmək üçün stash pop istifadə oluna bilər.',
        example: 'git switch -c feature/header\ngit fetch origin\ngit stash\ngit stash pop',
      },
    ],
    takeaway: 'Təhlükəsiz vərdiş: git restore və git reset --hard kimi əmrlər saxlanmamış işi silə bilər. Əvvəl git status yoxla, sonra nəyi geri qaytaracağını dəqiq anla.',
  },
  'html-structure': {
    introduction: 'HTML-i veb-səhifənin skeleti kimi düşün: brauzer bu skeleti oxuyur, məzmunun hansı hissəsinin başlıq, menyu və ya əsas mətn olduğunu anlayır. Səliqəli sənəd həm oxucuya, həm axtarış sistemlərinə, həm də köməkçi texnologiyalara yol göstərir.',
    sections: [
      {
        title: '1. Sənədin başlanğıcı',
        content: 'DOCTYPE brauzerə müasir HTML rejimindən istifadə etməli olduğunu bildirir. html kök elementidir; lang atributu səhifənin dilini ekran oxuyucularına və brauzer alətlərinə çatdırır.',
        example: '<!DOCTYPE html>\n<html lang="az">\n</html>',
      },
      {
        title: '2. Head: görünməyən, amma vacib məlumat',
        content: 'head daxilində charset Azərbaycan hərflərinin düzgün görünməsini, viewport mobil ekrana uyğun ölçülənməni, title isə brauzer vərəqində görünən səhifə adını təyin edir. Burada səhifənin özü deyil, onun haqqında məlumat saxlanılır.',
        example: '<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Mənim ilk səhifəm</title>\n</head>',
      },
      {
        title: '3. Body: səhifənin görünən məzmunu',
        content: 'İstifadəçinin görəcəyi başlıqlar, mətnlər, şəkillər və keçidlər body daxilində yerləşir. Əsas mövzu üçün bir aydın h1 seç, alt mövzuları isə h2 və h3 ilə iyerarxik təşkil et. Başlığı sadəcə böyük şrift kimi deyil, məzmunun quruluşu kimi seç.',
        example: '<body>\n  <main>\n    <h1>Veb dünyasına xoş gəldin</h1>\n    <p>Bu, mənim ilk səhifəmdir.</p>\n  </main>\n</body>',
      },
      {
        title: '4. Semantika niyə önəmlidir?',
        content: 'main səhifənin əsas məzmununu, header giriş hissəsini, nav naviqasiyanı, footer isə yekun və əlaqə məlumatlarını ifadə edir. Məqsədinə uyğun element seçmək səhifəni daha anlaşıqlı və əlçatan edir.',
      },
    ],
    takeaway: 'Yoxlama siyahısı: DOCTYPE var, html-də lang təyin olunub, head-də charset və title mövcuddur, görünən məzmun body və main daxilindədir.',
  },
  'html-semantic': {
    introduction: 'Mətn, keçid, cədvəl və media eyni səhifədə olduqda düzgün HTML elementləri oxucunun məzmunu tez başa düşməsinə kömək edir. Semantik elementlər təkcə görünüş deyil, hər hissənin məqsədini də bildirir.',
    sections: [
      {
        title: '1. Səhifəyə məna verən elementlər',
        content: 'header giriş və ya başlıq hissəsini, nav naviqasiya keçidlərini, main əsas məzmunu, section mövzu bölməsini, article müstəqil məzmunu, footer isə yekun məlumatı bildirir. Hər səhifədə əsas məzmun üçün bir main saxla.',
        example: '<header><h1>Səyahət qeydləri</h1></header>\n<nav><a href="#places">Məkanlar</a></nav>\n<main><section id="places"><h2>Məkanlar</h2></section></main>\n<footer>Əlaqə</footer>',
      },
      {
        title: '2. Keçid və cədvəl məlumatı',
        content: 'a elementi href ilə başqa səhifəyə və ya səhifə daxilindəki hissəyə keçid yaradır. Cədvəli sətir və sütunlarla ifadə olunan məlumat üçün istifadə et: caption cədvəli təsvir edir, th başlığı, td isə məlumat xanasını bildirir. Başlıq xanalarında scope yazmaq əlaqəli sətir və ya sütunu anlamağı asanlaşdırır.',
        example: '<a href="https://example.com">Ətraflı məlumat</a>\n<table>\n  <caption>Dərs cədvəli</caption>\n  <tr><th scope="col">Gün</th><th scope="col">Mövzu</th></tr>\n  <tr><td>Bazar ertəsi</td><td>HTML</td></tr>\n</table>',
      },
      {
        title: '3. Video və audio',
        content: 'video və audio elementlərinə controls əlavə etdikdə istifadəçi oynatma, pauza və səs səviyyəsini idarə edə bilir. Fayl tapılmadıqda göstəriləcək aydın mətn də ver. Mətn subtitrləri üçün video daxilində track elementindən istifadə etmək olar.',
        example: '<video controls>\n  <source src="video.mp4" type="video/mp4">\n  Brauzeriniz video formatını dəstəkləmir.\n</video>\n<audio controls src="podcast.mp3">Audio dəstəklənmir.</audio>',
      },
      {
        title: '4. iframe və məzmunun yerləşdirilməsi',
        content: 'iframe başqa səhifəni və ya xəritə/video kimi xarici məzmunu səhifənin içində göstərir. Ekran oxuyucular üçün ona məzmunu izah edən title yaz. Etibar edilməyən mənbələr üçün sandbox imkanlarını yoxla və yalnız lazım olan icazələri aç.',
        example: '<iframe src="https://example.com" title="Layihə haqqında əlavə məlumat"></iframe>',
      },
    ],
    takeaway: 'Əlçatanlıq üçün keçid mətni məqsədi izah etməli, cədvəldə başlıq olmalı, iframe title daşımalı, video və audio isə istifadəçiyə idarəetmə verməlidir.',
  },
  'html-forms': {
    introduction: 'Form istifadəçi ilə sayt arasındakı söhbətdir: sayt sual verir, istifadəçi cavab göndərir. Düzgün əlaqələndirilmiş label və uyğun input növləri formanı həm rahat, həm də əlçatan edir.',
    sections: [
      {
        title: '1. Class və id fərqi',
        content: 'class eyni üslubu və ya davranışı bir neçə elementdə təkrar istifadə etmək üçündür. id isə səhifədə unikal olmalıdır; label ilə input-u əlaqələndirmək və səhifə daxilində konkret hissəyə keçmək üçün yararlıdır.',
        example: '<section id="contact" class="content-card">\n  <h2>Əlaqə</h2>\n</section>',
      },
      {
        title: '2. Formanın skeleti',
        content: 'form istifadəçi məlumatını toplayır. action məlumatın hara göndəriləcəyini, method isə necə göndəriləcəyini bildirir. Hər input-a name ver; name olmadan dəyər göndərilən məlumatda iştirak etməyə bilər.',
        example: '<form action="/contact" method="post">\n  <!-- sahələr burada yerləşir -->\n  <button type="submit">Göndər</button>\n</form>',
      },
      {
        title: '3. Label, input və düzgün növ',
        content: 'label elementinin for dəyərini input-un id dəyəri ilə eyniləşdir. Beləliklə label-ə toxunmaq da sahəni fokuslayır. email üçün type="email", telefon üçün type="tel" kimi uyğun növ seç; required yalnız həqiqətən məcburi sahələrdə istifadə olunsun.',
        example: '<label for="email">Email ünvanın</label>\n<input id="email" name="email" type="email" autocomplete="email" required>',
      },
      {
        title: '4. Yaxşı forma təcrübəsi',
        content: 'Sahələrin yanında nə daxil etməli olduğunu aydın yaz. Məxfi məlumat istəmə, səhvləri istifadəçiyə başa düşülən dildə göstər və klaviatura ilə bütün sahələrə keçidin mümkün olduğunu yoxla.',
      },
    ],
    takeaway: 'Yadda saxla: class təkrar istifadə olunur, id unikaldır, label-for ilə input-id uyğun gəlir, name məlumatı tanıdır.',
  },
  'html-external-css': {
    introduction: 'HTML məzmunun nə olduğunu, CSS isə onun necə görünəcəyini təsvir edir. Üslubu ayrıca faylda saxlamaq səhifəni səliqəli edir və eyni dizaynı bir neçə səhifədə təkrar istifadə etməyə imkan verir.',
    sections: [
      {
        title: '1. Xarici CSS faylını qoş',
        content: 'style.css faylını HTML sənədi ilə head daxilindəki link elementi birləşdirir. href-dəki yol HTML faylının yerləşdiyi qovluğa nisbətlidir; fayl başqa qovluqdadırsa yolu ona uyğun yaz.',
        example: '<head>\n  <link rel="stylesheet" href="style.css">\n</head>',
      },
      {
        title: '2. Yazı tipi və ehtiyat font',
        content: 'font-family mətnin yazı tipini seçir. Əvvəl istədiyin fontu, sonra oxşar ehtiyat fontları, sonda isə ümumi ailəni göstər. Əsas font yüklənməsə belə mətn oxunaqlı qalacaq.',
        example: 'body {\n  font-family: Arial, Helvetica, sans-serif;\n}',
      },
      {
        title: '3. Fon və kontrast',
        content: 'background-color sadə fon rəngi, background isə rəng və ya şəkil kimi daha geniş fon dəyərləri təyin edir. Mətn və fon arasında kifayət qədər kontrast saxla; mətnin oxunaqlılığı dekorativ effektdən vacibdir.',
        example: 'body {\n  color: #172033;\n  background-color: #f3f7ff;\n}',
      },
      {
        title: '4. Dəyişiklikləri yoxla',
        content: 'HTML-də link yolunun düzgün olduğuna, brauzerin CSS faylını yüklədiyinə və selektorların gözlədiyin elementlərlə uyğunlaşdığına bax. Stil tətbiq olunmursa, əvvəl brauzer developer tools-da faylın yüklənməsini yoxla.',
      },
    ],
    takeaway: 'HTML-də məzmun, CSS-də görünüş: style.css faylını link ilə qoş, oxunaqlı font seç və fonla mətn kontrastını qoru.',
  },
  'html-qa': {
    introduction: 'Özünü yoxlamağın ən yaxşı yolu anlayışı nümunə ilə izah etməkdir. Aşağıdakı suallara cavab ver, sonra redaktorda kiçik səhifə qurub cavablarını yoxla.',
    sections: [
      {
        title: '1. Sənəd niyə DOCTYPE ilə başlayır?',
        content: 'DOCTYPE brauzerə sənədin HTML olduğunu və standart rejimdə göstərilməli olduğunu bildirir. lang atributu isə sənədin dilini təyin edir.',
        example: '<!DOCTYPE html>\n<html lang="az">',
      },
      {
        title: '2. Class və id nə ilə fərqlənir?',
        content: 'Eyni class-ı bir neçə elementdə istifadə etmək olar; id isə səhifədə unikal olmalıdır. Öz nümunəndə eyni class-ı iki kartda, fərqli id-ləri isə əlaqə hissəsi və formda yoxla.',
      },
      {
        title: '3. Formanı əlçatan edən nədir?',
        content: 'Hər input üçün label yaz, for və id dəyərlərini uyğunlaşdır, uyğun type və name təyin et. Düymənin məqsədi də aydın olmalıdır: məsələn, Göndər.',
        example: '<label for="name">Ad</label>\n<input id="name" name="name" type="text" required>',
      },
      {
        title: '4. Media və semantik elementləri necə seçməli?',
        content: 'Video/audio oynatma idarələri üçün controls əlavə et; iframe-ə title ver; məlumatı cədvəldə, naviqasiyanı nav-da göstər. Elementi görünüşünə görə deyil, daşıdığı məna və məqsədə görə seç.',
      },
    ],
    takeaway: 'Mini sınaq: semantik bir səhifə qur, label-li forma əlavə et, sonra hər elementin niyə seçildiyini bir cümlə ilə izah et.',
  },
}
