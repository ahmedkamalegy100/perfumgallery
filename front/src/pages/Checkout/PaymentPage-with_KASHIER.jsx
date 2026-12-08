const handleContinue = async () => {
  if (!selectedMethod) return;

  if (selectedMethod === "credit_card") {
    try {
      const res = await fetch("http://localhost:5000/api/payments/card/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, cart, shippingFee }), // no total: the server calculates it
      });
      const { paymentUrl } = await res.json();
      window.location.href = paymentUrl;
    } catch {
      alert("Could not start the payment. Please try again.");
    }
    return;
  }

  proceedToConfirmation(); // COD and InstaPay stay as they are
};