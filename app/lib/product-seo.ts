type CatalogItem = {
  name: string;
  slug: string;
  description: string;
  cat: string;
  brand?: string;
};

const models = new Map<string, [string, string]>([
  ['finscan-f350', [
    'სტომატოლოგიური 3D ტომოგრაფი Eighteeth FinScan F350',
    'FinScan F350 აერთიანებს 3D ტომოგრაფიას (CBCT) და პანორამულ გადაღებას. ხედვის ველი 16×10 სმ-მდეა. ცეფალომეტრიის მოდულის დამატება შესაძლებელია.',
  ]],
  ['helios-680', [
    'ინტრაორალური სკანერი Eighteeth Helios 680',
    'Helios 680 სადენიანი ინტრაორალური სკანერია კომპაქტური თავით. იწონის 161 გრამს. გაეცანით მახასიათებლებს და მოითხოვეთ ფასი საქართველოში.',
  ]],
  ['helios-700', [
    'უკაბელო ინტრაორალური სკანერი Eighteeth Helios 700',
    'Helios 700 პირის ღრუს უკაბელო სკანერია. კომპიუტერს Wi-Fi 6-ით უკავშირდება და 245 გრამს იწონის. გაეცანით მახასიათებლებსა და შეძენის პირობებს.',
  ]],
  ['acuvision-x', [
    'სტომატოლოგიური მიკროსკოპი Eighteeth AcuVision X',
    'AcuVision X სტომატოლოგიური მიკროსკოპია ჩაშენებული 4K კამერით. სამუშაო მანძილი 200-დან 450 მმ-მდე რეგულირდება.',
  ]],
  ['hager-g4', [
    'სტომატოლოგიური სავარძელი და დანადგარი Hager G4',
    'გაეცანით Hager G4-ის მართვის ფუნქციებსა და კომპლექტაციას. მოითხოვეთ თქვენი კლინიკისთვის შერჩეული დანადგარის ფასი და მონტაჟის პირობები.',
  ]],
  ['philden-s500', [
    'სტომატოლოგიური CAD/CAM ჩარხი Philden S500',
    'Philden S500 ხუთღერძიანი ჩარხია მშრალი ფრეზირებისთვის. გაეცანით დენტალური ლაბორატორიისთვის განკუთვნილი ჩარხის მახასიათებლებს და მოითხოვეთ ფასი.',
  ]],
  ['philden-s400', [
    'სტომატოლოგიური CAD/CAM ჩარხი Philden S400',
    'Philden S400 სველი ფრეზირებისთვის განკუთვნილი დენტალური ჩარხია გაგრილების სისტემით. გაეცანით ტექნიკურ მონაცემებს და მოითხოვეთ ფასი.',
  ]],
  ['sidelab-p1', [
    'სტომატოლოგიური 3D პრინტერი SideLab P1',
    'SideLab P1 კლინიკაში 3D ბეჭდვისთვისაა განკუთვნილი. პრინტერი მუშაობს როგორც კაფსულით, ისე პლატფორმით. გაეცანით ბეჭდვის რეჟიმებსა და მახასიათებლებს.',
  ]],
]);

const localizedNames = new Map([
  ['wisedent-j-type-contra-angle', 'Wisedent J-Type დაბალსიჩქარიანი კუთხური ბუნიკი'],
  ['wisedent-br-412k-implant', 'Wisedent BR-412K 20:1 იმპლანტოლოგიური ბუნიკი'],
  ['wisedent-br-422q-41a-ipr', 'Wisedent BR-422Q-41A 4:1 IPR ბუნიკის ნაკრები'],
  ['wisedent-low-speed-contra-angle', 'Wisedent დაბალსიჩქარიანი კუთხური ბუნიკი'],
  ['wisedent-low-speed-air-motor', 'Wisedent დაბალსიჩქარიანი პნევმოძრავა'],
  ['wisedent-low-speed-straight-handpiece', 'Wisedent დაბალსიჩქარიანი სწორი ბუნიკი'],
  ['wisedent-br-422ss-15', 'Wisedent BR-422SS-15 1:5 კუთხური ბუნიკი'],
  ['wisedent-br-103-gutta-cutter', 'Wisedent BR-103 გუტაპერჩის უკაბელო საჭრელი'],
  ['wisedent-br-412t-1-prosthetic-kit', 'Wisedent BR-412T-1 იმპლანტის პროთეზირების ნაკრები'],
  ['wisedent-br-412k-ed-implant', 'Wisedent BR-412K-ED 20:1 LED იმპლანტოლოგიური ბუნიკი'],
  ['helios-500', 'ინტრაორალური სკანერი Eighteeth Helios 500'],
  ['helios-600', 'ინტრაორალური სკანერი Eighteeth Helios 600'],
]);

export function productSeo(item: CatalogItem) {
  const { slug, name, cat, brand } = item;
  const model = models.get(slug);
  if (model) return { title: model[0], description: model[1] };

  const identity = [brand, name, slug].join(' ');
  if (/acuvision[ -]*x1\b/i.test(identity)) {
    return {
      title: 'სტომატოლოგიური მიკროსკოპი Eighteeth AcuVision X1',
      description: 'AcuVision X1 სტომატოლოგიური მიკროსკოპია აპოქრომატული ოპტიკითა და LED განათებით. გაეცანით სამუშაო მანძილის რეგულირების შესაძლებლობებსა და კომპლექტაციას.',
    };
  }
  if (/x[ -]*line/i.test(identity) && /\bxdc\b/i.test(identity)) {
    return {
      title: 'ინტრაორალური რენტგენის აპარატი Xline XDC',
      description: 'Xline XDC სტომატოლოგიური რენტგენის აპარატია. მოითხოვეთ ფასი ცალკე აპარატისთვის ან ციფრულ ვიზიოგრაფთან ერთად.',
    };
  }
  if (slug.startsWith('nanopix-')) {
    return { title: 'Eighteeth ' + name, description: name + ' — ციფრული რენტგენის სენსორი ინტრაორალური გადაღებისთვის. გაეცანით სენსორის მახასიათებლებს და მოითხოვეთ ფასი.' };
  }
  const label = brand?.split('/')[0].trim();
  const title = localizedNames.get(slug) ??
    (label && !name.toLowerCase().includes(label.toLowerCase()) ? label + ' ' + name : name);
  const detail = (item.description.trim() || cat).replace(/\s+/g, ' ');
  const prefix = detail.toLowerCase().startsWith(name.toLowerCase()) ? '' : title + ' — ';
  let description = prefix + detail;
  if (description.length > 160 || slug.startsWith('wisedent-')) {
    description = title + ' — გაეცანით ტექნიკურ მახასიათებლებს და მოითხოვეთ ფასი საქართველოში.';
  } else if (description.length < 100) {
    description = description.replace(/[.!?]?$/, '.') + ' მოითხოვეთ ფასი და გაეცანით შეძენის პირობებს.';
  }
  return { title, description };
}
