import TaskDetailClient from './TaskDetailClient'

interface Props {
  params: Promise<{ id: string }>
}

export default async function TaskDetailPage({ params }: Props) {
  const { id } = await params

  return <TaskDetailClient taskId={id} />
}
