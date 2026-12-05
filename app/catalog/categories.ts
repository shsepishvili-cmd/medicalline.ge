export const catalogCategories = [
  { slug: 'intraoral-scanners', title: 'ინტრაორალური სკანერები', img: '/images/helios700.png', products: ['helios-680', 'helios-700', 'helios-600', 'helios-500'], description: 'შეადარეთ Eighteeth Helios-ის სადენიანი და უკაბელო სკანერები. დემოზე შეგიძლიათ შეამოწმოთ სკანირების პროცესი და ფაილების გაზიარება.' },
  { slug: 'cbct', title: 'სტომატოლოგიური ტომოგრაფები (CBCT)', img: '/images/finscan.png', products: ['finscan-f350'], description: 'გაეცანით FinScan F350-ის კონფიგურაციებს და დაგეგმეთ კლინიკაში მონტაჟი Medical Line Georgia-ს გუნდთან ერთად.' },
  { slug: 'microscopes', title: 'სტომატოლოგიური მიკროსკოპები', img: '/images/acuvisionx.jpg', products: ['acuvision-x', 'acuvision-x1'], description: 'გაეცანით AcuVision X და X1 მოდელებს. კონსულტაციაზე დააზუსტეთ ოპტიკა, კამერის ვარიანტები და მონტაჟის პირობები.' },
  { slug: 'dental-chairs', title: 'სტომატოლოგიური სავარძლები', img: '/images/hager-g4.jpg', products: ['hager-g4', 'hager-p1', 'hager-h5', 'hager-g3', 'hager-g5'], description: 'შეარჩიეთ Hager-ის სავარძელი კლინიკისთვის. შეთავაზებისას დააზუსტეთ საბაზო კომპლექტაცია, დამატებითი აღჭურვილობა და ასპირაციის მოთხოვნები.' },
] as const;

export function categoryPath(slug: string) {
  return `/catalog/category/${slug}`;
}
