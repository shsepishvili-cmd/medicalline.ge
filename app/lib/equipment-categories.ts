import { products as part1 } from '../catalog/data-part1';
import { products as part2 } from '../catalog/data-part2';

type Product = (typeof part1)[number] | (typeof part2)[number];
type EquipmentCategory = { slug: string; title: string; description: string; select: (p: Product) => boolean };
export const equipmentCategories: EquipmentCategory[] = [
  { slug: 'cbct', title: 'სტომატოლოგიური ტომოგრაფები (CBCT)', description: 'შეარჩიეთ 3D ტომოგრაფი კლინიკისთვის. გაეცანით სკანირების ველსა და აპარატის კომპლექტაციას; მონტაჟის პირობებისა და ფასის დასაზუსტებლად დაგვიკავშირდით.', select: p => p.slug === 'finscan-f350' },
  { slug: 'intraoral-scanners', title: 'ინტრაორალური სკანერები', description: 'შეადარეთ პირის ღრუს სადენიანი და უსადენო ციფრული სკანერები. შეარჩიეთ მოდელი სამუშაო პროცესის, კომპიუტერის მოთხოვნებისა და პროგრამული თავსებადობის გათვალისწინებით.', select: p => p.slug.startsWith('helios-') },
  { slug: 'dental-milling', title: 'სტომატოლოგიური CAD/CAM ჩარხები', description: 'სტომატოლოგიური ლაბორატორიის მშრალი და სველი საღარავი დანადგარები. მოდელის შერჩევისას გაითვალისწინეთ დასამუშავებელი მასალები და წარმოების მოცულობა.', select: p => p.slug.startsWith('philden-') },
  { slug: 'dental-xray', title: 'სტომატოლოგიური რენტგენის აპარატები', description: 'კედელზე სამონტაჟო და პორტატული დენტალური რენტგენი ინტრაორალური დიაგნოსტიკისთვის. დააზუსტეთ მონტაჟისა და გამოყენების პირობები.', select: p => p.slug.startsWith('hyperlight') || p.slug === 'le-ray-w' },
  { slug: 'rvg-sensors', title: 'ვიზიოგრაფები და დენტალური RVG სენსორები', description: 'ციფრული რენტგენის სენსორები სხვადასხვა ზომით. შეარჩიეთ ვიზიოგრაფი გამოსახულების, აქტიური ფართობისა და პროგრამული თავსებადობის მიხედვით.', select: p => p.slug.startsWith('nanopix-') },
  { slug: 'dental-microscopes', title: 'სტომატოლოგიური მიკროსკოპები', description: 'დენტალური მიკროსკოპები ენდოდონტიისა და სხვა სტომატოლოგიური პროცედურებისთვის. გაითვალისწინეთ ოპტიკა, სამუშაო მანძილი და ვიზუალიზაციის შესაძლებლობები.', select: p => p.slug.startsWith('acuvision-') },
  { slug: 'dental-chairs', title: 'სტომატოლოგიური სავარძლები და დანადგარები', description: 'შეარჩიეთ სტომატოლოგიური სავარძელი კლინიკის სამუშაო სივრცისა და საჭირო კომპლექტაციის მიხედვით. დაგვიკავშირდით კონფიგურაციისა და ფასის დასაზუსტებლად.', select: p => p.slug.startsWith('hager-') },
  { slug: 'autoclaves', title: 'სტომატოლოგიური ავტოკლავები', description: 'ორთქლის სტერილიზაციის აპარატები კლინიკისთვის. შეადარეთ კამერის მოცულობა, სტერილიზაციის ციკლები და ინსტრუმენტების დატვირთვის მოთხოვნები.', select: p => /ავტოკლავი/.test(p.name) },
  { slug: 'endodontics', title: 'ენდოდონტიური აპარატურა და ინსტრუმენტები', description: 'ენდომოტორები, აპექსლოკატორები, ენდოფაილები და არხის ობტურაციის სისტემები. შეარჩიეთ მოწყობილობები თქვენი ენდოდონტიური სამუშაო პროტოკოლისთვის.', select: p => p.cat === 'ენდოდონტია' },
  { slug: 'dental-lasers', title: 'სტომატოლოგიური ლაზერები', description: 'დენტალური ლაზერული აპარატურა. გამოყენების ჩვენებების, ტექნიკური პარამეტრებისა და კომპლექტაციის დასაზუსტებლად დაგვიკავშირდით.', select: p => p.slug === 'dental-laser' },
  { slug: 'dental-hygiene', title: 'სტომატოლოგიური ჰიგიენის აპარატურა', description: 'ულტრაბგერითი სკალერები და აირ-ჭავლოვანი გამწმენდი ბუნიკები პროფესიული ჰიგიენისთვის. შეარჩიეთ შესაბამისი მოწყობილობა და თავსებადი აქსესუარები.', select: p => p.slug === 'ultramint-pro' || p.slug === 'air-polisher' },
];
export function categoryProducts(category: EquipmentCategory) {
  return [...part1, ...part2].filter(category.select);
}
