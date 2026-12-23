import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: {
      nav: { home:'Home', laboratory:'Laboratory', builder:'Molecules', explorer:'Explore', about:'About' },
      common: { enter:'Enter the laboratory', discover:'Discover the project', camera:'Use camera', mouse:'Use mouse', reset:'Reset', hint:'Hint', back:'Back to laboratory', next:'Next experiment' },
      home: { eyebrow:'Interactive molecular science', title:'Reach beyond the visible.', subtitle:'ATOMA makes molecular science tangible through hand, mouse, and touch interaction.', description:'A browser-local chemistry experience for hands, mouse, and touch.', privacy:'Camera frames stay on this device.' },
    }},
    ar: { translation: {
      nav: { home:'الرئيسية', laboratory:'المختبر', builder:'باني الجزيئات', explorer:'استكشف', about:'عن المشروع' },
      common: { enter:'ادخل المختبر', discover:'اكتشف المشروع', camera:'استخدم الكاميرا', mouse:'استخدم الماوس', reset:'إعادة', hint:'تلميح', back:'العودة للمختبر', next:'التجربة التالية' },
      home: { eyebrow:'علوم جزيئية تفاعلية', title:'امسك الذرة بإيدك', subtitle:'ركّب الجزيئات بتحريك الذرات، تابع تقدمك، وشوف العلم من منظور جديد.', description:'تجربة كيمياء تعمل داخل المتصفح وتدعم اليد والماوس واللمس.', privacy:'صور الكاميرا بتتحلل على الجهاز ومابتتسجلش.' },
    }},
    ja: { translation: {
      nav: { home:'ホーム', laboratory:'研究室', builder:'分子ビルダー', explorer:'科学を探る', about:'このプロジェクト' },
      common: { enter:'研究室へ入る', discover:'プロジェクトを見る', camera:'カメラを使う', mouse:'マウスを使う', reset:'リセット', hint:'ヒント', back:'研究室に戻る', next:'次の実験' },
      home: { eyebrow:'インタラクティブ分子科学', title:'Atoms in Your Hand', subtitle:'原子を動かして分子を組み立て、学習を確認し、新しい視点で科学を見つめます。', description:'手、マウス、タッチで使えるブラウザ内の化学体験です。', privacy:'カメラ映像はこの端末内で処理され、保存されません。' },
    }},
  },
  lng: localStorage.getItem('atoms-language') || 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
