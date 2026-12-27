"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { ImageIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { apiRequest, errorMessage, fetchCategory } from "@/lib/api"
import type { IssueType } from "@/lib/types"

import { MapWithMarker } from "./MapWithMarker"

const MAX_IMAGE_BYTES = 10 * 1024 * 1024

const formSchema = z.object({
  setoresImpactados: z.string().min(1, "Selecione um setor"),
  tipoInconformidade: z.string().min(1, "Selecione o tipo de inconformidade"),
  descricao: z
    .string()
    .min(10, "Descrição deve ter no mínimo 10 caracteres")
    .max(2000, "Descrição deve ter no máximo 2000 caracteres"),
  coords: z.object({ lat: z.number(), lng: z.number() }, { error: "Marque o local no mapa" }),
})

type ReportFormValues = z.infer<typeof formSchema>

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function ReportForm() {
  const router = useRouter()
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [issueTypes, setIssueTypes] = useState<IssueType[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      setoresImpactados: "",
      tipoInconformidade: "",
      descricao: "",
    },
  })
  const { setValue } = form

  const handleLocationChange = useCallback(
    ({ lat, lng }: google.maps.LatLngLiteral) => {
      setValue("coords", { lat, lng }, { shouldValidate: true })
    },
    [setValue],
  )

  const categoryName = form.watch("setoresImpactados")
  const coords = form.watch("coords")

  useEffect(() => {
    if (!categoryName) return

    let current = true
    setIssueTypes([])
    setValue("tipoInconformidade", "")

    fetchCategory(categoryName).then(
      (category) => current && setIssueTypes(category.issueTypes),
      (error) => current && toast.error(errorMessage(error)),
    )

    return () => {
      current = false
    }
  }, [categoryName, setValue])

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("A foto deve ter no máximo 10 MB.")
      return
    }
    setSelectedImage(file)
  }

  async function onSubmit(values: ReportFormValues) {
    try {
      await apiRequest("/problems", {
        method: "POST",
        authenticated: true,
        body: {
          description: values.descricao,
          latitude: values.coords.lat,
          longitude: values.coords.lng,
          issueTypeId: values.tipoInconformidade,
          imageUrl: selectedImage ? await readAsDataUrl(selectedImage) : "",
        },
      })
      toast.success("Denúncia enviada!")
      router.push("/minhas-ocorrencias")
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {/* Map Section */}
        <Card className="flex min-h-32 items-center justify-center border-2 border-dashed">
          <MapWithMarker onLocationChange={handleLocationChange}/>
        </Card>
        <p className="text-xs text-muted-foreground">
          {coords ? `Coordenadas: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}` : "Toque no mapa para marcar o local."}
        </p>
        {form.formState.errors.coords && (
          <p className="text-sm text-destructive">{form.formState.errors.coords.message ?? "Marque o local no mapa"}</p>
        )}
        {/* Setores Impactados - FIRST */}
        <FormField
          control={form.control}
          name="setoresImpactados"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Setores Impactados</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione o setor" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Espaços Públicos">Espaços Públicos</SelectItem>
                  <SelectItem value="Infraestrutura Urbana">Infraestrutura Urbana</SelectItem>
                  <SelectItem value="Mobilidade e Transporte">Mobilidade e Transporte</SelectItem>
                  <SelectItem value="Saneamento e Meio Ambiente">Saneamento e Meio Ambiente</SelectItem>
                  <SelectItem value="Segurança e Cidadania">Segurança e cidadania</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {issueTypes.length > 0 && (
          <FormField
            control={form.control}
            name="tipoInconformidade"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Problemáticas</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecione a problemática" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {issueTypes.map((issueType) => (
                      <SelectItem key={issueType.id} value={issueType.id}>
                        {issueType.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}


        {/* Descrição */}
        <FormField
          control={form.control}
          name="descricao"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição</FormLabel>
              <FormControl>
                <div className="relative">
                  <Textarea placeholder="Descreva a ocorrência..." className="min-h-32 resize-none pr-12" {...field} />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="absolute bottom-2 right-2 h-8 w-8"
                    aria-label="Adicionar foto"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ImageIcon className="h-4 w-4" />
                  </Button>
                  <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </div>
              </FormControl>
              {selectedImage && <p className="text-xs text-muted-foreground">Foto: {selectedImage.name}</p>}
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          size="lg"
          className="mt-2 h-14 text-base font-bold"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? "Enviando..." : "Enviar Denúncia"}
        </Button>
      </form>
    </Form>
  )
}
