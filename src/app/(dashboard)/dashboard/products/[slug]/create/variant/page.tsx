import { VariantCreateFormNavigate } from "./_components/variant-create-navigate";

type DashboardProductsCreateVariantPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function DashboardProductsCreateVariantPage ( props: DashboardProductsCreateVariantPageProps ) {
  const params = await props.params;
  const { slug } = params;
  return (
    <VariantCreateFormNavigate slug={slug} />
  )
}