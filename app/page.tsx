"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Star,
  Shield,
  Truck,
  Clock,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  X,
  CreditCard,
  QrCode,
  Check,
} from "lucide-react"
import Image from "next/image"

export default function MickeyMouseCupPage() {
  const [timeLeft, setTimeLeft] = useState({
    hours: 23,
    minutes: 59,
    seconds: 59,
  })

  const [currentImage, setCurrentImage] = useState(0)
  const [isLiked, setIsLiked] = useState(false)
  const [stockLeft, setStockLeft] = useState(47)
  const [deliveryDate, setDeliveryDate] = useState("")
  const [showCheckout, setShowCheckout] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("pix")
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    cpf: "", // adicionando campo CPF
    cep: "",
    address: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "", // Adicionado campo state, mas não obrigatório na validação
  })
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [paymentResult, setPaymentResult] = useState<any>(null)
  const [cardData, setCardData] = useState({
    number: "",
    holder_name: "",
    exp_month: "",
    exp_year: "",
    cvv: "",
  })
  const [pixCopied, setPixCopied] = useState(false)
  const pixCodeRef = useRef<HTMLTextAreaElement>(null) // Ref para o textarea do código PIX

  const productImages = ["/images/mickey-cup-main.png", "/images/mickey-cup-lifestyle.png", "/images/mickey-charm.png"]

  useEffect(() => {
    const today = new Date()
    const delivery = new Date(today)
    delivery.setDate(today.getDate() + 7)

    const deliveryFormatted = delivery.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })

    setDeliveryDate(deliveryFormatted)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 }
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 }
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 }
        }
        return prev
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const stockTimer = setInterval(() => {
      if (Math.random() < 0.1 && stockLeft > 15) {
        setStockLeft((prev) => prev - 1)
      }
    }, 30000)

    return () => clearInterval(stockTimer)
  }, [stockLeft])

  const scrollToOrder = () => {
    setShowCheckout(true)
  }

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % productImages.length)
  }

  const prevImage = () => {
    setCurrentImage((prev) => (prev - 1 + productImages.length) % productImages.length)
  }

  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
    }
    return value
  }

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 11) {
      if (numbers.length <= 10) {
        return numbers.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3")
      } else {
        return numbers.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
      }
    }
    return value
  }

  const formatCEP = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 8) {
      return numbers.replace(/(\d{5})(\d{3})/, "$1-$2")
    }
    return value
  }

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const fetchAddressByCEP = async (cep: string) => {
    const cleanCEP = cep.replace(/\D/g, "")
    if (cleanCEP.length === 8) {
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`)
        const data = await response.json()
        if (!data.erro) {
          setFormData((prev) => ({
            ...prev,
            address: data.logradouro || "",
            neighborhood: data.bairro || "",
            city: data.localidade || "",
            state: data.uf || "", // Preenche o estado automaticamente
          }))
        }
      } catch (error) {
        console.error("Erro ao buscar CEP:", error)
      }
    }
  }

  const handleInputChange = (field: string, value: string) => {
    let formattedValue = value

    switch (field) {
      case "cpf":
        formattedValue = formatCPF(value)
        break
      case "phone":
        formattedValue = formatPhone(value)
        break
      case "cep":
        formattedValue = formatCEP(value)
        // Buscar endereço automaticamente quando CEP estiver completo
        if (formattedValue.replace(/\D/g, "").length === 8) {
          fetchAddressByCEP(formattedValue)
        }
        break
    }

    setFormData((prev) => ({
      ...prev,
      [field]: formattedValue,
    }))
  }

  const handleCardInputChange = (field: string, value: string) => {
    setCardData((prev) => ({ ...prev, [field]: value }))
  }

  const handleFinishOrder = async () => {
    setIsProcessingPayment(true)

    try {
      if (
        !formData.name ||
        !formData.phone ||
        !formData.email ||
        !formData.cpf ||
        !formData.cep ||
        !formData.address ||
        !formData.number ||
        !formData.neighborhood ||
        !formData.city
      ) {
        alert("Por favor, preencha todos os campos obrigatórios.")
        setIsProcessingPayment(false)
        return
      }

      if (paymentMethod === "card") {
        if (!cardData.number || !cardData.holder_name || !cardData.exp_month || !cardData.exp_year || !cardData.cvv) {
          alert("Por favor, preencha todos os dados do cartão.")
          setIsProcessingPayment(false)
          return
        }
      }

      console.log("[v0] Enviando dados para API:", { ...formData, paymentMethod })

      const paymentData = {
        ...formData,
        paymentMethod: paymentMethod === "pix" ? "pix" : "credit_card", // mapeamento correto
        ...(paymentMethod === "card" && { cardData }),
      }

      const response = await fetch("/api/payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paymentData),
      })

      const result = await response.json()

      console.log("[v0] Resposta recebida:", result)

      if (result.success) {
        setPaymentResult(result)
        if (paymentMethod === "pix") {
          console.log("[v0] Dados do PIX:", {
            qr_code: result.transaction?.pix?.pix_qr_code,
            qr_code_base64: result.transaction?.pix?.qr_code_base64,
            pix_url: result.transaction?.pix?.pix_url,
          })
        }
      } else {
        console.error("[v0] Erro no pagamento:", result)
        alert(`Erro ao processar pagamento: ${result.error}`)
        if (result.details) {
          console.error("[v0] Detalhes do erro:", result.details)
        }
      }
    } catch (error) {
      console.error("[v0] Payment error:", error)
      alert("Erro ao processar pagamento. Tente novamente.")
    } finally {
      setIsProcessingPayment(false)
    }
  }

  const resetCheckout = () => {
    setPaymentResult(null)
    setShowCheckout(false)
    setFormData({
      name: "",
      phone: "",
      email: "",
      cpf: "", // resetar CPF
      cep: "",
      address: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: "", // Resetar o estado, mesmo que não seja mais usado no formulário
    })
    setCardData({
      number: "",
      holder_name: "",
      exp_month: "",
      exp_year: "",
      cvv: "",
    })
    setPixCopied(false) // Resetar estado de cópia do PIX
  }

  const copyPixCode = async () => {
    const pixCode = paymentResult?.transaction?.pix?.pix_qr_code
    if (pixCode && pixCodeRef.current) {
      try {
        await navigator.clipboard.writeText(pixCode)
        setPixCopied(true)
        setTimeout(() => setPixCopied(false), 2000)
      } catch (err) {
        console.error("Erro ao copiar código PIX:", err)
      }
    }
  }

  // função handleSubmit para validação
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (
      !formData.name ||
      !formData.phone ||
      !formData.email ||
      !formData.cpf ||
      !formData.cep ||
      !formData.address ||
      !formData.number ||
      !formData.neighborhood ||
      !formData.city
    ) {
      alert("Por favor, preencha todos os campos obrigatórios.")
      return
    }

    // Validar email
    if (!validateEmail(formData.email)) {
      alert("Por favor, insira um e-mail válido.")
      return
    }

    // Validar CPF (11 dígitos)
    if (formData.cpf.replace(/\D/g, "").length !== 11) {
      alert("Por favor, insira um CPF válido.")
      return
    }

    // Validar telefone (10 ou 11 dígitos)
    const phoneNumbers = formData.phone.replace(/\D/g, "")
    if (phoneNumbers.length < 10 || phoneNumbers.length > 11) {
      alert("Por favor, insira um telefone válido.")
      return
    }

    // Se todas as validações passarem, chame handleFinishOrder
    handleFinishOrder()
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {showCheckout && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white p-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">{paymentResult ? "Pagamento Processado" : "Finalizar Pedido"}</h2>
              <button onClick={resetCheckout} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {paymentResult ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-4">
                    <h3 className="text-lg font-semibold text-gray-800">PIX via QR Code</h3>
                    <img src="/images/pix-icon.png" alt="PIX" className="w-8 h-8" />
                  </div>

                  <div className="text-center py-4">
                    <img src="/images/pix-logo.png" alt="PIX powered by Banco Central" className="mx-auto h-16" />
                  </div>

                  <div className="text-center space-y-4">
                    <h4 className="text-blue-600 font-semibold text-lg">Informação de pagamento</h4>

                    <div className="space-y-3">
                      <div className="pb-2">
                        <span className="text-lg font-bold text-gray-800">Valor a pagar: </span>
                        <span className="text-lg font-bold text-green-600">BRL 9.99</span>
                      </div>

                      <div className="pb-2">
                        <span className="text-lg font-bold text-gray-800">Prazo de pagamento: </span>
                        <span className="text-lg text-gray-600">
                          {new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    </div>

                    <p className="text-gray-700 font-semibold mt-6">Escolha uma forma de pagamento:</p>
                  </div>

                  <div className="bg-blue-50 p-6 space-y-4">
                    <h5 className="text-blue-700 font-semibold mb-4">
                      Identificando sua transferência com um identificador único
                    </h5>

                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <span className="bg-blue-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-medium flex-shrink-0 mt-0.5">
                          1
                        </span>
                        <p className="text-gray-700 leading-relaxed">Copie o código PIX abaixo</p>
                      </div>

                      <button
                        onClick={copyPixCode}
                        className={`w-full py-4 px-6 rounded-lg font-semibold text-white transition-all duration-200 ${
                          pixCopied ? "bg-green-600 hover:bg-green-700" : "bg-green-500 hover:bg-green-600"
                        }`}
                      >
                        {pixCopied ? (
                          <div className="flex items-center justify-center gap-2">
                            <Check className="w-5 h-5" />
                            Código PIX Copiado!
                          </div>
                        ) : (
                          "Copiar Código PIX"
                        )}
                      </button>

                      <div className="flex items-start gap-3">
                        <span className="bg-blue-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-medium flex-shrink-0 mt-0.5">
                          2
                        </span>
                        <p className="text-gray-700 leading-relaxed">
                          Abra o aplicativo do seu banco e vá na opção <strong>PIX</strong>
                        </p>
                      </div>

                      <div className="flex items-start gap-3">
                        <span className="bg-blue-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-medium flex-shrink-0 mt-0.5">
                          3
                        </span>
                        <p className="text-gray-700 leading-relaxed">
                          Escolha a opção <strong>PIX Copia e Cola</strong> ou <strong>Pagar com código</strong>
                        </p>
                      </div>

                      <div className="flex items-start gap-3">
                        <span className="bg-blue-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-medium flex-shrink-0 mt-0.5">
                          4
                        </span>
                        <p className="text-gray-700 leading-relaxed">
                          Cole o código copiado e confirme o pagamento de <strong>R$ 9,99</strong>
                        </p>
                      </div>

                      <div className="flex items-start gap-3">
                        <span className="bg-green-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-medium flex-shrink-0 mt-0.5">
                          5
                        </span>
                        <p className="text-gray-700 leading-relaxed">
                          <strong>Pronto!</strong> Seu pedido será processado automaticamente após o pagamento
                        </p>
                      </div>
                    </div>

                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mt-6">
                      <div className="flex">
                        <div className="ml-3">
                          <p className="text-sm text-yellow-700">
                            <strong>Importante:</strong> O pagamento PIX é processado instantaneamente. Você receberá a
                            confirmação do pedido em alguns segundos após o pagamento.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Código PIX oculto para cópia */}
                  <div className="hidden">
                    <textarea
                      ref={pixCodeRef}
                      value={paymentResult?.transaction?.pix?.pix_qr_code || ""}
                      readOnly
                      className="opacity-0 absolute -left-9999px"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="bg-muted/30 rounded-lg p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 relative">
                        <Image src="/images/mickey-cup-main.png" alt="Copo Mickey" fill className="object-contain" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">Copo Térmico Mickey Mouse</h3>
                        <p className="text-sm text-muted-foreground">500ml • Aço Inoxidável • Com Canudo</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-lg font-bold text-green-600">R$ 9,99</span>
                          <span className="text-sm text-muted-foreground line-through">R$ 79,90</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Dados Pessoais</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Nome Completo *</label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => handleInputChange("name", e.target.value)}
                          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Seu nome completo"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">CPF *</label>
                        <input
                          type="text"
                          value={formData.cpf}
                          onChange={(e) => handleInputChange("cpf", e.target.value)}
                          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="000.000.000-00"
                          maxLength={14}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Telefone *</label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => handleInputChange("phone", e.target.value)}
                          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="(11) 99999-9999"
                          maxLength={15}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">E-mail *</label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleInputChange("email", e.target.value)}
                          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="seu@email.com"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Endereço de Entrega</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">CEP *</label>
                        <input
                          type="text"
                          value={formData.cep}
                          onChange={(e) => handleInputChange("cep", e.target.value)}
                          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="00000-000"
                          maxLength={9}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Número *</label>
                        <input
                          type="text"
                          value={formData.number}
                          onChange={(e) => handleInputChange("number", e.target.value)}
                          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="123"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-2">Endereço *</label>
                        <input
                          type="text"
                          value={formData.address}
                          onChange={(e) => handleInputChange("address", e.target.value)}
                          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Rua, Avenida, etc."
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Complemento</label>
                        <input
                          type="text"
                          value={formData.complement}
                          onChange={(e) => handleInputChange("complement", e.target.value)}
                          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Apto, Bloco, etc."
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Bairro *</label>
                        <input
                          type="text"
                          value={formData.neighborhood}
                          onChange={(e) => handleInputChange("neighborhood", e.target.value)}
                          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Seu bairro"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Cidade *</label>
                        <input
                          type="text"
                          value={formData.city}
                          onChange={(e) => handleInputChange("city", e.target.value)}
                          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Sua cidade"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Estado</label>
                        <input
                          type="text"
                          value={formData.state}
                          onChange={(e) => handleInputChange("state", e.target.value)}
                          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Seu estado"
                          readOnly // Campo readOnly pois é preenchido pelo CEP
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Forma de Pagamento</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <button
                        onClick={() => setPaymentMethod("pix")}
                        className={`p-4 border rounded-lg flex items-center gap-3 transition-all ${
                          paymentMethod === "pix"
                            ? "border-green-500 bg-green-50 text-green-700"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <QrCode className="w-6 h-6" />
                        <div className="text-left">
                          <div className="font-semibold">PIX</div>
                          <div className="text-sm text-muted-foreground">Aprovação instantânea</div>
                        </div>
                      </button>
                      <button
                        onClick={() => setPaymentMethod("card")}
                        className={`p-4 border rounded-lg flex items-center gap-3 transition-all ${
                          paymentMethod === "card"
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <CreditCard className="w-6 h-6" />
                        <div className="text-left">
                          <div className="font-semibold">Cartão</div>
                          <div className="text-sm text-muted-foreground">Crédito ou Débito</div>
                        </div>
                      </button>
                    </div>

                    {paymentMethod === "card" && (
                      <div className="space-y-4 bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <h4 className="font-semibold text-blue-700">Dados do Cartão</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium mb-2">Número do Cartão *</label>
                            <input
                              type="text"
                              value={cardData.number}
                              onChange={(e) => handleCardInputChange("number", e.target.value)}
                              className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                              placeholder="1234 5678 9012 3456"
                              maxLength={19}
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium mb-2">Nome no Cartão *</label>
                            <input
                              type="text"
                              value={cardData.holder_name}
                              onChange={(e) => handleCardInputChange("holder_name", e.target.value)}
                              className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                              placeholder="Nome como está no cartão"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Mês *</label>
                            <select
                              value={cardData.exp_month}
                              onChange={(e) => handleCardInputChange("exp_month", e.target.value)}
                              className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            >
                              <option value="">Mês</option>
                              {Array.from({ length: 12 }, (_, i) => (
                                <option key={i + 1} value={i + 1}>
                                  {String(i + 1).padStart(2, "0")}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Ano *</label>
                            <select
                              value={cardData.exp_year}
                              onChange={(e) => handleCardInputChange("exp_year", e.target.value)}
                              className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            >
                              <option value="">Ano</option>
                              {Array.from({ length: 10 }, (_, i) => {
                                const year = new Date().getFullYear() + i
                                return (
                                  <option key={year} value={year}>
                                    {year}
                                  </option>
                                )
                              })}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">CVV *</label>
                            <input
                              type="text"
                              value={cardData.cvv}
                              onChange={(e) => handleCardInputChange("cvv", e.target.value)}
                              className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                              placeholder="123"
                              maxLength={4}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
                      {paymentMethod === "pix"
                        ? "💡 Com PIX você recebe o produto mais rápido e tem desconto especial!"
                        : "💳 Parcelamento disponível em até 12x sem juros no cartão de crédito."}
                    </div>
                  </div>

                  <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <span>Produto:</span>
                      <span>R$ 9,99</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Frete:</span>
                      <span className="text-green-600 font-semibold">GRÁTIS</span>
                    </div>
                    <div className="border-t border-border/20 pt-3 flex justify-between items-center font-bold text-lg">
                      <span>Total:</span>
                      <span className="text-green-600">R$ 9,99</span>
                    </div>
                    <div className="text-sm text-muted-foreground text-center">
                      ✓ Entrega garantida até {deliveryDate}
                    </div>
                  </div>

                  <Button
                    onClick={handleSubmit} // Usando handleSubmit para finalizar o pedido
                    disabled={isProcessingPayment}
                    className="w-full h-14 text-lg font-bold bg-green-600 hover:bg-green-700 disabled:opacity-50"
                  >
                    {isProcessingPayment ? (
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Processando...
                      </div>
                    ) : (
                      "🛒 FINALIZAR PEDIDO - R$ 9,99"
                    )}
                  </Button>

                  <div className="text-xs text-muted-foreground text-center space-y-1">
                    <p>🔒 Seus dados estão protegidos com criptografia SSL</p>
                    <p>✅ Compra 100% segura e garantida</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <nav className="border-b border-border/20 py-3 md:py-4 px-3 md:px-4 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center">
            <img src="/images/copoz-logo.jpeg" alt="CopoZ Store" className="h-8 md:h-10 w-auto" />
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <Badge variant="secondary" className="text-xs bg-green-100 text-green-700 border-green-200 px-2 py-1">
              <span className="hidden sm:inline">18.247+ vendidos hoje</span>
              <span className="sm:hidden">18k+ vendidos</span>
            </Badge>
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 md:w-4 md:h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-xs md:text-sm font-medium">4.9</span>
            </div>
          </div>
        </div>
      </nav>

      <section className="py-4 md:py-8 lg:py-12 px-3 md:px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-4 md:gap-8 lg:gap-12 items-start">
            <div className="space-y-3 md:space-y-4">
              <div className="relative marketplace-card">
                <div className="relative aspect-square slide-in">
                  <Image
                    src={productImages[currentImage] || "/placeholder.svg"}
                    alt="Copo Térmico Mickey Mouse"
                    fill
                    className="object-contain p-2 md:p-4"
                    priority
                  />

                  <button
                    onClick={prevImage}
                    className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 carousel-button"
                  >
                    <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 carousel-button"
                  >
                    <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
                  </button>

                  <div className="absolute bottom-2 md:bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 md:gap-2">
                    {productImages.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImage(index)}
                        className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-all duration-200 ${
                          index === currentImage
                            ? "bg-primary scale-110"
                            : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <Badge className="absolute top-2 md:top-4 right-2 md:right-4 bg-red-500 text-white shadow-lg animate-pulse text-xs md:text-sm px-2 py-1">
                  Restam {stockLeft}
                </Badge>
              </div>

              <div className="flex gap-2 md:gap-3 justify-center">
                {productImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImage(index)}
                    className={`thumbnail-button w-12 h-12 md:w-16 md:h-16 lg:w-20 lg:h-20 ${
                      index === currentImage ? "border-primary shadow-md" : "border-border hover:border-primary/50"
                    }`}
                  >
                    <Image
                      src={image || "/placeholder.svg"}
                      alt={`Produto ${index + 1}`}
                      fill
                      className="object-contain p-1 md:p-2"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 md:space-y-6 lg:space-y-8">
              <div className="space-y-3 md:space-y-4">
                <div className="flex items-center gap-1.5 md:gap-2 flex-wrap">
                  <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700 border-blue-200 px-2 py-1">
                    Viral no TikTok
                  </Badge>
                  <Badge variant="outline" className="text-xs border-orange-200 text-orange-700 px-2 py-1">
                    #1 Mais Vendido
                  </Badge>
                  <Badge className="text-xs bg-purple-100 text-purple-700 border-purple-200 px-2 py-1">75% OFF</Badge>
                </div>

                <h1 className="text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold text-balance leading-tight">
                  Copo Térmico Mickey Mouse
                  <span className="block text-sm md:text-base lg:text-lg font-normal text-muted-foreground mt-1 md:mt-2">
                    Aço Inoxidável • 500ml • Com Canudo e Chaveiro
                  </span>
                </h1>

                <div className="flex items-center gap-2 md:gap-4 flex-wrap">
                  <div className="flex items-center gap-0.5 md:gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 md:w-4 md:h-5 lg:w-5 lg:h-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <span className="text-xs md:text-sm text-muted-foreground">4.9 (3.247 avaliações)</span>
                  <span className="text-xs md:text-sm text-green-600 font-medium">
                    <span className="hidden sm:inline">18.247+ vendidos</span>
                    <span className="sm:hidden">18k+ vendidos</span>
                  </span>
                </div>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-3 md:p-4 flex items-start gap-2 md:gap-3">
                <AlertCircle className="w-4 h-4 md:w-5 md:h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="text-xs md:text-sm">
                  <p className="font-medium text-red-700">⚠️ ATENÇÃO: Estoque Limitado!</p>
                  <p className="text-red-600 mt-1">
                    Apenas {stockLeft} unidades restantes.
                    <span className="hidden sm:inline"> Milhares de pessoas estão vendo este produto agora.</span>
                  </p>
                </div>
              </div>

              <div className="price-section space-y-3 md:space-y-4">
                <div className="flex items-baseline gap-2 md:gap-3 flex-wrap">
                  <span className="text-2xl md:text-3xl lg:text-4xl font-bold text-green-600">R$ 9,99</span>
                  <span className="text-lg md:text-xl text-muted-foreground line-through">R$ 79,90</span>
                  <Badge className="bg-red-500 text-white shadow-sm text-xs md:text-sm px-2 md:px-3 py-1">-80%</Badge>
                </div>

                <div className="space-y-1.5 md:space-y-2 text-xs md:text-sm">
                  <div className="text-green-600 font-medium">✓ Entregamos para todo Brasil</div>
                  <div className="text-green-600 font-medium">✓ Garantia de 30 dias ou seu dinheiro de volta</div>
                  <div className="text-green-600 font-medium">✓ Entrega garantida até {deliveryDate}</div>
                </div>

                <div className="flex items-center gap-1.5 md:gap-2 lg:gap-4 text-xs md:text-sm flex-wrap justify-center md:justify-start">
                  <div className="bg-red-100 text-red-700 px-2 md:px-3 py-1 rounded-full font-mono text-xs md:text-sm border border-red-200">
                    {String(timeLeft.hours).padStart(2, "0")}h
                  </div>
                  <div className="bg-red-100 text-red-700 px-2 md:px-3 py-1 rounded-full font-mono text-xs md:text-sm border border-red-200">
                    {String(timeLeft.minutes).padStart(2, "0")}m
                  </div>
                  <div className="bg-red-100 text-red-700 px-2 md:px-3 py-1 rounded-full font-mono text-xs md:text-sm border border-red-200">
                    {String(timeLeft.seconds).padStart(2, "0")}s
                  </div>
                  <span className="text-red-600 font-bold text-xs md:text-sm">OFERTA ACABA!</span>
                </div>
              </div>

              <div className="space-y-3 md:space-y-4">
                <Button
                  onClick={scrollToOrder}
                  className="w-full h-12 md:h-14 lg:h-16 text-base md:text-lg lg:text-xl font-bold bg-green-600 hover:bg-green-700 shadow-xl hover:shadow-2xl transition-all duration-200 animate-pulse flex flex-col items-center justify-center py-2"
                >
                  <span>🛒 COMPRAR AGORA - R$ 9,99</span>
                  <span className="text-xs md:text-sm font-normal">Restam apenas {stockLeft} unidades</span>
                </Button>

                <div className="text-center text-xs md:text-sm text-muted-foreground space-y-1">
                  <p>
                    ⏰ <strong>2.847 pessoas</strong> compraram nas últimas 24h
                  </p>
                  <p>
                    🔥 <strong>127 pessoas</strong> estão vendo agora
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 md:gap-3 lg:gap-4 text-center text-xs md:text-sm">
                <div className="trust-badge">
                  <Truck className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-primary" />
                  <span className="font-medium text-xs md:text-sm">Nacional</span>
                  <span className="text-xs text-muted-foreground hidden md:block">Todo Brasil</span>
                </div>
                <div className="trust-badge">
                  <Shield className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-primary" />
                  <span className="font-medium text-xs md:text-sm">Compra Segura</span>
                  <span className="text-xs text-muted-foreground hidden md:block">SSL 256 bits</span>
                </div>
                <div className="trust-badge">
                  <Clock className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-primary" />
                  <span className="font-medium text-xs md:text-sm">Entrega em 7 Dias </span>
                  <span className="text-xs text-muted-foreground hidden md:block">até {deliveryDate}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold mb-8">Especificações Técnicas Detalhadas</h2>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              {[
                { label: "Material Principal", value: "Aço Inoxidável 304 (Grau Alimentício)" },
                { label: "Capacidade", value: "500ml (±10ml)" },
                { label: "Isolamento", value: "Parede Dupla a Vácuo" },
                { label: "Retenção Térmica", value: "6h quente (65°C+) • 12h gelado (4°C-)" },
                { label: "Dimensões", value: "22cm (A) x 7cm (Ø) x 350g" },
                { label: "Tampa", value: "Rosca com Vedação Silicone" },
                { label: "Canudo", value: "Aço Inox 304 + Escova Limpeza" },
                { label: "Chaveiro", value: "Metal Esmaltado 3cm" },
                { label: "Certificações", value: "FDA • LFGB • BPA Free" },
                { label: "Garantia", value: "30 dias + Suporte Vitalício" },
              ].map((spec, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center py-3 px-4 bg-card rounded-lg border border-border/20"
                >
                  <span className="font-medium text-sm">{spec.label}</span>
                  <span className="text-muted-foreground text-sm text-right">{spec.value}</span>
                </div>
              ))}
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-600" />
                  Certificações de Qualidade
                </h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>
                    ✓ <strong>FDA Aprovado</strong> - Seguro para alimentos (EUA)
                  </li>
                  <li>
                    ✓ <strong>LFGB Certificado</strong> - Padrão Europeu de Qualidade
                  </li>
                  <li>
                    ✓ <strong>BPA Free</strong> - Livre de Bisfenol A
                  </li>
                  <li>
                    ✓ <strong>ISO 9001</strong> - Sistema de Gestão da Qualidade
                  </li>
                  <li>
                    ✓ <strong>INMETRO</strong> - Certificado para mercado brasileiro
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Características Técnicas</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>
                    ✓ <strong>Isolamento a Vácuo:</strong> Tecnologia de parede dupla
                  </li>
                  <li>
                    ✓ <strong>Vedação Hermética:</strong> Tampa com anel de silicone
                  </li>
                  <li>
                    ✓ <strong>Resistente:</strong> Suporta quedas de até 1,5m
                  </li>
                  <li>
                    ✓ <strong>Anti-vazamento:</strong> 100% à prova de vazamentos
                  </li>
                  <li>
                    ✓ <strong>Fácil Limpeza:</strong> Boca larga + canudo desmontável
                  </li>
                  <li>
                    ✓ <strong>Durabilidade:</strong> Resistente a riscos e corrosão
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Controle de Qualidade</h3>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <ul className="space-y-1 text-sm text-green-700">
                    <li>
                      🔬 <strong>Testado em Laboratório:</strong> 15 testes de qualidade
                    </li>
                    <li>
                      📊 <strong>Taxa de Defeito:</strong> Menos de 0,1%
                    </li>
                    <li>
                      🏭 <strong>Fábrica Certificada:</strong> ISO 14001 (Ambiental)
                    </li>
                    <li>
                      📋 <strong>Inspeção:</strong> 100% dos produtos inspecionados
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 bg-card rounded-lg p-6 border border-border/20">
            <h3 className="font-semibold mb-4 text-center">Por que escolher nosso copo térmico?</h3>
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div className="space-y-2">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-2xl">🏆</span>
                </div>
                <h4 className="font-medium">Qualidade Premium</h4>
                <p className="text-sm text-muted-foreground">
                  Aço inoxidável 304 de grau alimentício, o mesmo usado em equipamentos hospitalares
                </p>
              </div>
              <div className="space-y-2">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-2xl">🌡️</span>
                </div>
                <h4 className="font-medium">Isolamento Superior</h4>
                <p className="text-sm text-muted-foreground">
                  Tecnologia de vácuo duplo mantém temperatura 2x mais tempo que copos comuns
                </p>
              </div>
              <div className="space-y-2">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-2xl">✅</span>
                </div>
                <h4 className="font-medium">Garantia Total</h4>
                <p className="text-sm text-muted-foreground">
                  30 dias para troca + suporte vitalício + reposição gratuita em caso de defeito
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-16">
          <h2 className="text-3xl md:text-4xl font-light">O que dizem nossos clientes</h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Maria Silva",
                comment: "Chegou super rápido! O copo é lindo e realmente mantém a temperatura.",
                rating: 5,
              },
              {
                name: "João Santos",
                comment: "Comprei para minha filha e ela amou! Qualidade excelente pelo preço.",
                rating: 5,
              },
              {
                name: "Ana Costa",
                comment: "Produto exatamente como na foto. O chaveiro é um charme!",
                rating: 5,
              },
            ].map((review, index) => (
              <div key={index} className="space-y-4">
                <div className="flex justify-center">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-muted-foreground italic">"{review.comment}"</p>
                <p className="font-medium">{review.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-card/50 border-t border-border/30 py-8 md:py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 mb-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <img src="/images/copoz-logo.jpeg" alt="CopoZ Store" className="h-6 w-auto" />
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Sua loja oficial de produtos Disney com qualidade garantida e entrega rápida para todo o Brasil.
              </p>
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">4.9/5 (18.247+ avaliações)</span>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold">Atendimento</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>📧 Copozstore@gmail.com</p>
                <p>⏰ Segunda a Sexta: 9h às 18h</p>
                <p>📦 Sábado: 9h às 14h</p>
                <p className="text-xs text-orange-600 font-medium">* Não temos WhatsApp no momento</p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold">Informações</h4>
              <div className="space-y-2 text-sm">
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors block">
                  Termos de Uso
                </a>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors block">
                  Política de Privacidade
                </a>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors block">
                  Política de Troca e Devolução
                </a>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors block">
                  Rastreamento de Pedidos
                </a>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold">Garantias</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span className="text-muted-foreground">Compra 100% Segura</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Truck className="w-4 h-4 text-blue-600" />
                  <span className="text-muted-foreground">Frete Grátis Brasil</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-purple-600" />
                  <span className="text-muted-foreground">Garantia 30 dias</span>
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  <p>🔒 SSL 256 bits</p>
                  <p>💳 Pagamento Seguro</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-border/30 pt-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-center md:text-left">
                <p className="text-sm text-muted-foreground">© 2024 Mickey Store - Todos os direitos reservados</p>
                <p className="text-xs text-muted-foreground mt-1">
                  CNPJ: 00.000.000/0001-00 | Razão Social: Mickey Store Ltda.
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>🇧🇷 Empresa Brasileira</span>
                <span>•</span>
                <span>✅ Loja Verificada</span>
                <span>•</span>
                <span>🏆 Selo de Qualidade</span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-muted/30 rounded-lg">
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              <strong>Aviso:</strong> Este produto não é fabricado pela Disney. É um produto inspirado no personagem
              Mickey Mouse. Todas as marcas registradas pertencem aos seus respectivos proprietários. Produto licenciado
              para uso comercial conforme legislação brasileira.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
