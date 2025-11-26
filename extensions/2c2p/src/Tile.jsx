import { Tile, reactExtension, useCartSubscription } from '@shopify/ui-extensions-react/point-of-sale'

// Update this to your app's tunnel URL
const APP_URL = 'https://additional-region-practice-paperbacks.trycloudflare.com'

const TileComponent = () => {
  const cart = useCartSubscription()

  const handlePress = async () => {
    const payload = {
      grandTotal: cart?.grandTotal || '0.00',
      subtotal: cart?.subtotal || '0.00',
      taxTotal: cart?.taxTotal || '0.00',
      discount: cart?.cartDiscount?.amount || 0,
      discountCode: cart?.cartDiscount?.discountDescription || null,
      lineItems: cart?.lineItems?.map(item => ({
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        productId: item.productId,
        variantId: item.variantId,
      })) || [],
      timestamp: new Date().toISOString(),
    }

    try {
      const response = await fetch(`${APP_URL}/api/proxy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain',
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()
      if (result.success) {
        console.log('✅ Cart sent:', payload.grandTotal)
      }
    } catch (error) {
      console.error('❌ Error:', error.message)
    }
  }

  // Display the grand total (final amount after discounts)
  const hasItems = cart?.lineItems?.length > 0
  const displayTotal = cart?.grandTotal || '0.00'

  return (
    <Tile
      title="Send to 2C2P"
      subtitle={hasItems ? `Total: $${displayTotal}` : 'No items'}
      onPress={handlePress}
      enabled={hasItems}
    />
  )
}

export default reactExtension('pos.home.tile.render', () => {
  return <TileComponent />
})
