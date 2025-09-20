import { type NextRequest, NextResponse } from "next/server"

const CINQPAY_API_URL = "https://api.cinqpay.com.br/api"
const API_TOKEN = process.env.CINQPAY_API_TOKEN

interface PaymentData {
  name: string
  phone: string
  email: string
  cpf: string // adicionado CPF como obrigatório
  cep: string
  address: string
  number: string
  complement: string
  neighborhood: string
  city: string
  state?: string // estado agora é opcional
  paymentMethod: "pix" | "credit_card"
  cardData?: {
    number: string
    holder_name: string
    exp_month: number
    exp_year: number
    cvv: string
  }
}

export async function POST(request: NextRequest) {
  try {
    const paymentData: PaymentData = await request.json()

    console.log("[v0] Dados recebidos:", paymentData)
    console.log("[v0] API Token presente:", !!API_TOKEN)

    if (!API_TOKEN) {
      console.error("[v0] CINQPAY_API_TOKEN não configurado")
      return NextResponse.json({ error: "Token da API não configurado" }, { status: 500 })
    }

    // Preparar dados para a API CinqPay
    const cinqPayData = {
      amount: 999, // R$ 9,99 em centavos
      offer_hash: "mickey_cup_offer", // Hash da oferta (você deve configurar isso na CinqPay)
      payment_method: paymentData.paymentMethod === "pix" ? "pix" : "credit_card",
      ...(paymentData.paymentMethod === "credit_card" &&
        paymentData.cardData && {
          card: {
            number: paymentData.cardData.number.replace(/\s/g, ""),
            holder_name: paymentData.cardData.holder_name,
            exp_month: paymentData.cardData.exp_month,
            exp_year: paymentData.cardData.exp_year,
            cvv: paymentData.cardData.cvv,
          },
        }),
      customer: {
        name: paymentData.name,
        email: paymentData.email,
        phone_number: paymentData.phone.replace(/\D/g, ""),
        document: paymentData.cpf.replace(/\D/g, ""), // usando CPF do formulário
        street_name: paymentData.address,
        number: paymentData.number,
        complement: paymentData.complement,
        neighborhood: paymentData.neighborhood,
        city: paymentData.city,
        state: paymentData.state || "SP", // valor padrão se estado não fornecido
        zip_code: paymentData.cep.replace(/\D/g, ""),
      },
      cart: [
        {
          product_hash: "mickey_cup_product", // Hash do produto (configurar na CinqPay)
          title: "Copo Térmico Mickey Mouse",
          cover: null,
          price: 999,
          quantity: 1,
          operation_type: 1,
          tangible: true,
          product_id: 1,
          offer_id: 1,
        },
      ],
      installments: 1,
      expire_in_days: 1,
      transaction_origin: "api",
      tracking: {
        src: "",
        utm_source: "",
        utm_medium: "",
        utm_campaign: "",
        utm_term: "",
        utm_content: "",
      },
    }

    console.log("[v0] Dados enviados para CinqPay:", JSON.stringify(cinqPayData, null, 2))

    // Fazer requisição para a API CinqPay
    const response = await fetch(`${CINQPAY_API_URL}/public/v1/transactions?api_token=${API_TOKEN}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(cinqPayData),
    })

    const result = await response.json()

    console.log("[v0] Resposta da CinqPay:", result)
    console.log("[v0] Status da resposta:", response.status)

    if (!response.ok) {
      console.error("[v0] CinqPay API Error:", result)
      return NextResponse.json(
        {
          error: "Erro ao processar pagamento",
          details: result,
          status: response.status,
        },
        { status: 400 },
      )
    }

    if (paymentData.paymentMethod === "pix") {
      if (!result.pix || (!result.pix.pix_qr_code && !result.pix.qr_code_base64)) {
        console.error("[v0] Resposta do PIX incompleta:", result)
        return NextResponse.json(
          {
            error: "Dados do PIX não retornados pela API",
            details: result,
          },
          { status: 400 },
        )
      }
    }

    // Retornar resposta da CinqPay
    return NextResponse.json({
      success: true,
      transaction: result,
      paymentMethod: paymentData.paymentMethod,
    })
  } catch (error) {
    console.error("[v0] Payment processing error:", error)
    return NextResponse.json(
      {
        error: "Erro interno do servidor",
        details: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 },
    )
  }
}
