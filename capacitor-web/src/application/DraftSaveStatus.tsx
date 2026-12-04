const copies:Record<string,[string,string,string]>={
 ko:['이 기기에 암호화 저장 중…','이 기기에 암호화 저장됨 · 같은 계정으로 이어 쓰기','이 탭에 임시 저장됨'],
 en:['Saving securely on this device…','Encrypted on this device · resume with the same account','Saved temporarily in this tab'],
 fr:['Enregistrement chiffré en cours…','Chiffré sur cet appareil · reprenez avec le même compte','Enregistré temporairement dans cet onglet'],
 ru:['Сохранение на устройстве…','Зашифровано на этом устройстве · продолжите с тем же аккаунтом','Временно сохранено в этой вкладке'],
 ar:['جارٍ الحفظ المشفر على هذا الجهاز…','محفوظ مشفرًا على هذا الجهاز · تابع بالحساب نفسه','محفوظ مؤقتًا في علامة التبويب هذه'],
 fa:['در حال ذخیره رمزگذاری‌شده…','رمزگذاری‌شده در این دستگاه · با همان حساب ادامه دهید','ذخیره موقت در این زبانه']
};
export function DraftSaveStatus({language,saving,persistent}:{language:string;saving:boolean;persistent:boolean}){
 const copy=copies[language]??copies.en;
 return <p className="application-save-status" role="status" aria-live="polite" data-saving={saving}>{persistent?copy[saving?0:1]:copy[2]}</p>;
}
