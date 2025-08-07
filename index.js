
const express = require('express');
const Stripe = require('stripe');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const stripe = Stripe(process.env.STRIPE_SECRET_KEY); // use environment variable for security

app.use(cors());
app.use(bodyParser.json());

app.post('/api/create-invoice', async (req, res) => {
  const { name, location, email } = req.body;

  try {
    const customer = await stripe.customers.create({
      name: `${name} – ${location}`,
      email
    });

    await stripe.invoiceItems.create({
      customer: customer.id,
      amount: 50000,
      currency: 'usd',
      description: 'QVault CDMO Site License'
    });

    const invoice = await stripe.invoices.create({
      customer: customer.id,
      auto_advance: true,
      collection_method: 'send_invoice',
      days_until_due: 14
    });

    await stripe.invoices.sendInvoice(invoice.id);
    res.status(200).json({ success: true });
  } catch (err) {
    console.error('Stripe error:', err);
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`QVault backend running on port ${PORT}`));
