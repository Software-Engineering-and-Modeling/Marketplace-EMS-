import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { productsApi } from './api'

export const productKeys = {
  all: ['products'],
  list: (params) => [...productKeys.all, 'list', params],
  detail: (id) => [...productKeys.all, 'detail', id],
}

export function useProducts(params = {}) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => productsApi.list(params),
    // mantém a lista anterior na tela enquanto os filtros novos carregam
    placeholderData: keepPreviousData,
  })
}

export function useProduct(id) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => productsApi.getById(id),
    enabled: Boolean(id),
  })
}

export function useCreateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input) => productsApi.create(input),
    // o produto novo aparece na lista sem recarregar a página
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  })
}
