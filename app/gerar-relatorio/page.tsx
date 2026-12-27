"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { ArrowLeft, FileText, Download, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

import { useSocket } from '@/hooks/useSocket';
import { useAuth } from "@/hooks/useAuth"
import { apiRequest, errorMessage, fetchCategory } from "@/lib/api"
import type { IssueType } from "@/lib/types"

const REPORT_TIMEOUT_MS = 60_000

export default function GerarRelatorioPage() {
  const router = useRouter()
  
  // Estados de Auth e Socket
  const { user } = useAuth();
  
  // Estados da UI
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [problematicas, setProblematicas] = useState<IssueType[]>([])

  // Estados do Filtro (Simplificado num objeto só)
  const [filters, setFilters] = useState({
    status: "",
    categoryId: "", // ID da categoria (UUID)
    startDate: "",
    endDate: ""
  })
  
  // Estado auxiliar só pra controlar o Select visual de nomes
  const [selectedCategoryName, setSelectedCategoryName] = useState("")

  const socket = useSocket(user)

  useEffect(() => {
    if (!socket) return

    socket.on("report_ready", ({ downloadUrl }: { downloadUrl: string }) => {
      setIsLoading(false)
      setPdfUrl(downloadUrl)
      toast.success("Relatório pronto para download!")
    })
    socket.on("report_failed", ({ message }: { message: string }) => {
      setIsLoading(false)
      toast.error(message)
    })

    return () => {
      socket.off("report_ready")
      socket.off("report_failed")
    }
  }, [socket])

  useEffect(() => {
    if (!isLoading) return

    const timeout = setTimeout(() => {
      setIsLoading(false)
      toast.error("O relatório demorou demais. Tente novamente.")
    }, REPORT_TIMEOUT_MS)

    return () => clearTimeout(timeout)
  }, [isLoading])

  useEffect(() => {
    if (!selectedCategoryName) return

    let current = true
    fetchCategory(selectedCategoryName).then(
      (category) => {
        if (!current) return
        setFilters((previous) => ({ ...previous, categoryId: category.id }))
        setProblematicas(category.issueTypes)
      },
      (error) => current && toast.error(errorMessage(error)),
    )

    return () => {
      current = false
    }
  }, [selectedCategoryName])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!user) {
      toast.error("Você precisa estar logado.")
      return
    }
    if (!socket?.connected) {
      toast.error("Sem conexão em tempo real com o servidor. Recarregue a página.")
      return
    }

    setIsLoading(true)
    setPdfUrl(null)

    try {
      const activeFilters = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ""))
      await apiRequest("/reports/export", {
        method: "POST",
        authenticated: true,
        body: { filters: activeFilters },
      })
      toast.info("Solicitação enviada! Aguardando processamento...")
    } catch (error) {
      setIsLoading(false)
      toast.error(errorMessage(error))
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b bg-card px-4 py-4">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">Gerar Relatório</h1>
            <p className="text-sm text-muted-foreground">Configure os filtros e gere seu relatório</p>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-6">
        <div className="mx-auto max-w-2xl space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Filtros do Relatório</CardTitle>
              <CardDescription>Selecione os critérios para filtrar as ocorrências.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* 1. STATUS */}
                <div className="space-y-2">
                  <Label htmlFor="status">Status da Ocorrência</Label>
                  <Select 
                    value={filters.status} 
                    onValueChange={(val) => {
                      const novoStatus = val === "ALL" ? "" : val;
                      setFilters({...filters, status: novoStatus});                  
                    }}
                  >
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Todos os status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">Todos</SelectItem>
                      <SelectItem value="OPEN">Abertos</SelectItem>
                      <SelectItem value="SOLVED">Resolvidos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* 2. CATEGORIA (SETORES) */}
                <div className="space-y-2">
                  <Label>Setor Impactado</Label>
                  <Select 
                    value={selectedCategoryName} 
                    onValueChange={(val) => setSelectedCategoryName(val)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o setor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Espaços Públicos">Espaços Públicos</SelectItem>
                      <SelectItem value="Infraestrutura Urbana">Infraestrutura Urbana</SelectItem>
                      <SelectItem value="Mobilidade e Transporte">Mobilidade e Transporte</SelectItem>
                      <SelectItem value="Saneamento e Meio Ambiente">Saneamento e Meio Ambiente</SelectItem>
                      <SelectItem value="Segurança e Cidadania">Segurança e Cidadania</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* 3. PROBLEMÁTICAS (Opcional - só mostra se tiver issues carregadas) */}
                {/* Nota: Seu backend atual filtra por Categoria ID, mas se quiser filtrar por IssueType específico teria que ajustar o back.
                    Vou deixar aqui apenas visual ou se quiser expandir o filtro depois. */}
                {problematicas.length > 0 && (
                   <div className="p-2 bg-muted rounded text-xs text-muted-foreground">
                      {problematicas.length} tipos de problemas encontrados nesta categoria.
                      (O relatório filtrará por toda a categoria).
                   </div>
                )}

                {/* 4. DATAS */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Data Início</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={filters.startDate}
                      onChange={(e) => {
                      const dataInicio = e.target.value === "ALL" ? "" : e.target.value;
                      setFilters({...filters, startDate: dataInicio}); 
                      }}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="endDate">Data Fim</Label>
                    <Input 
                      id="endDate" 
                      type="date" 
                      value={filters.endDate} 
                      onChange={(e) => {
                        const endDateNew = e.target.value === "ALL" ? "" : e.target.value;
                        setFilters({...filters, endDate: endDateNew}); 
                      }} 
                    />
                  </div>
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Processando no Servidor...
                    </>
                  ) : (
                    <>
                      <FileText className="mr-2 h-5 w-5" />
                      Solicitar Relatório
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* PREVIEW DO PDF */}
          {pdfUrl && (
            <Card className="animate-in fade-in slide-in-from-bottom-4">
              <CardHeader>
                <CardTitle className="text-green-600 flex items-center gap-2">
                   Sucesso!
                </CardTitle>
                <CardDescription>Seu relatório foi gerado e está pronto.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="aspect-[8.5/11] w-full overflow-hidden rounded-lg border bg-muted shadow-sm">
                  <iframe src={pdfUrl} className="h-full w-full" title="Preview" />
                </div>
                <Button asChild size="lg" className="w-full bg-green-600 hover:bg-green-700">
                  <a href={pdfUrl} download="relatorio-alerta-cidadao.pdf">
                    <Download className="mr-2 h-5 w-5" />
                    Baixar Arquivo Agora
                  </a>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}