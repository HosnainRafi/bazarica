import React from 'react'
import AddProductFormClient from './AddProductFormClient'

export default function AddProductForm({session}) {
  return (
    <div>
       <AddProductFormClient session={session}/>
    </div>
  )
}
