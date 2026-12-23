export const getMyBusiness = (db, user) =>
  db.businesses.find((item) => item.id === user?.businessId) ||
  db.businesses.find((item) => item.ownerId === user?.id) ||
  null

export const getBusinessProducts = (db, businessId) => {
  const portalProducts = db.products.filter((item) => item.businessId === businessId)
  if (portalProducts.length) return portalProducts
  return db.catalogProducts
    .filter((item) => item.businessId === businessId)
    .map((item) => ({
      ...item,
      stock: 0,
      sold: 0,
      active: true,
    }))
}
