import { Box } from '@mui/material'
import React from 'react'

// Вымышленные контакты для демонстрации.
export default function ContactsInfo() {
  return (
    <Box display="grid" gridTemplateColumns="repeat(12, 1fr)" gap={2}>
        <Box gridColumn="span 12">
            <h2>Контакты учебного центра «Пример»</h2>
            <h3>Телефон: +7 (000) 000-00-00</h3>
            <h3><a href='mailto:info@example.com'>info@example.com</a></h3>
            <h3><a href='https://example.com' rel="noreferrer" target="_blank">example.com</a></h3>
        </Box>
        <Box gridColumn="span 6">
            <h4>Кампус «Север»</h4>
            <h5>ул. Примерная, д. 1 (вымышленный адрес)</h5>
        </Box>
        <Box gridColumn="span 6">
            <h4>Кампус «Юг»</h4>
            <h5>ул. Учебная, д. 2 (вымышленный адрес)</h5>
        </Box>
    </Box>
  )
}
