import { createFileRoute } from '@tanstack/react-router'
import FifthComposer from '../components/FifthComposer'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return <FifthComposer />
}
