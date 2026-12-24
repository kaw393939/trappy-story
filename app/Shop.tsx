'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  MapPin,
  Minus,
  Plus,
  ReceiptText,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react'
import { picture } from './copy'
import { shopCopy } from './shop-copy'
import './shop.css'

type Props = {
  lang: keyof typeof shopCopy
  bagOpen: boolean
  setBagOpen: (v: boolean) => void
  onCount: (n: number) => void
}

const prices = { 'trappy-plush': 28, 'zippy-plush': 26, 'coloring-book': 12, tee: 24 }
type Product = keyof typeof prices
const catalog = Object.keys(prices) as Product[]
const sizes = ['XS', 'S', 'M', 'L', 'XL', '2XL']
const storageKey = 'trappy-story.shop.v1'
const maxQuantity = 99
type Line = { id: Product; size: string; quantity: number }
type Order = { date: number; items: Line[]; route: number }
type Data = { bag: Line[]; orders: Order[] }
type View = 'item' | 'bag' | 'checkout' | 'history' | 'order' | 'complete'
const blank: Data = { bag: [], orders: [] }
const fares = [0, 4]
const keyOf = (line: Line) => line.id + line.size
const cost = (line: Line) => prices[line.id] * line.quantity
const subtotal = (lines: Line[]) => lines.reduce((sum, line) => sum + cost(line), 0)
const receiptId = (date: number) => '#TJ-' + date.toString(36).toUpperCase()

function validItems(items: Line[]) {
  return (
    Array.isArray(items) &&
    items.every(
      (item) =>
        item &&
        catalog.includes(item.id) &&
        (item.id === 'tee' ? sizes.includes(item.size) : item.size === '') &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= maxQuantity,
    ) &&
    new Set(items.map(keyOf)).size === items.length
  )
}

function decode(raw: string | null): Data {
  if (!raw) return blank
  try {
    const data: Data = JSON.parse(raw)
    const orders = Array.isArray(data?.orders)
      ? data.orders.filter(
          (order) =>
            order &&
            Number.isSafeInteger(order.date) &&
            order.date > 0 &&
            order.date <= 8640000000000000 &&
            (order.route === 0 || order.route === 1) &&
            validItems(order.items) &&
            order.items.length > 0,
        )
      : []
    return { bag: validItems(data?.bag) ? data.bag : [], orders }
  } catch {
    return blank
  }
}

export default function Shop({ lang, bagOpen, setBagOpen, onCount }: Props) {
  const t = shopCopy[lang]
  const [data, setData] = useState<Data>(blank)
  const [offline, setOffline] = useState(false)
  const [view, setView] = useState<View>('bag')
  const [item, setItem] = useState<Line>({ id: 'trappy-plush', size: '', quantity: 1 })
  const [route, setRoute] = useState(0)
  const [receipt, setReceipt] = useState<Order | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const scrollArea = useRef<HTMLDivElement>(null)
  const { bag, orders } = data
  const count = bag.reduce((n, line) => n + line.quantity, 0)
  const selected = bag.find((line) => keyOf(line) === keyOf(item))
  const remaining = maxQuantity - (selected?.quantity ?? 0)
  const quantity = Math.min(item.quantity, remaining)
  const currency = new Intl.NumberFormat(lang, {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
  const money = (value: number) => currency.format(value)
  const stamp = (value: number) =>
    new Date(value).toLocaleString(lang, { dateStyle: 'medium', timeStyle: 'short' })
  const title = {
    bag: t.bag,
    item: t.item,
    checkout: t.checkout,
    history: t.history,
    order: t.order,
    complete: t.order,
  }[view]

  useEffect(() => {
    try {
      setData(decode(localStorage.getItem(storageKey)))
    } catch {
      setOffline(true)
    }
    function sync(e: StorageEvent) {
      if (e.key === storageKey || e.key === null) setData(decode(e.newValue))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  useEffect(() => {
    onCount(count)
  }, [count, onCount])

  useEffect(() => {
    const node = dialog.current!
    if (!bagOpen) {
      setView('bag')
      return
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    node.showModal()
    return () => {
      node.close()
      document.body.style.overflow = previous
    }
  }, [bagOpen])

  useEffect(() => {
    if (!bagOpen) return
    if (view === 'checkout' && count === 0) setView('bag')
  }, [count, bagOpen, view])

  useEffect(() => {
    if (bagOpen) {
      heading.current?.focus({ preventScroll: true })
      scrollArea.current?.scrollTo(0, 0)
    }
  }, [bagOpen, view])

  function save(next: Data) {
    setData(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setOffline(false)
    } catch {
      setOffline(true)
    }
  }

  function open(next: View) {
    setView(next)
    setBagOpen(true)
  }

  function close() {
    setBagOpen(false)
  }

  function shop() {
    close()
    document.getElementById('shop')?.scrollIntoView({ block: 'start' })
  }

  function update(line: Line, n: number) {
    const next =
      n === 0 ? bag.filter((l) => l !== line) : bag.map((l) => (l === line ? { ...l, quantity: n } : l))
    save({ ...data, bag: next })
  }

  function add() {
    if (!quantity) return
    if (selected) update(selected, selected.quantity + quantity)
    else save({ ...data, bag: [...bag, { ...item, quantity }] })
    setView('bag')
  }

  function placeOrder() {
    if (!bag.length) return
    const order = { date: Date.now(), items: bag, route }
    save({ bag: [], orders: [order, ...orders] })
    setReceipt(order)
    setView('complete')
  }

  function stepper(label: string, n: number, max: number, change: (n: number) => void) {
    return (
      <div className="shop-stepper" role="group" aria-label={label}>
        <button aria-label={t.decrease} disabled={n <= 1} onClick={() => change(n - 1)}>
          <Minus size={15} />
        </button>
        <span aria-live="polite">{n}</span>
        <button aria-label={t.increase} disabled={n >= max} onClick={() => change(n + 1)}>
          <Plus size={15} />
        </button>
      </div>
    )
  }

  function lines(items: Line[], editable = false) {
    return (
      <ul className="shop-lines">
        {items.map((line) => {
          const name = t.products[line.id][0] + (line.size ? ' · ' + line.size : '')
          return (
            <li key={keyOf(line)}>
              <img alt="" src={picture(line.id)} width={84} height={84} />
              <div>
                <div className="shop-pair">
                  <strong>{name}</strong>
                  <strong>{money(cost(line))}</strong>
                </div>
                {editable ? (
                  <div className="shop-pair">
                    {stepper(name, line.quantity, maxQuantity, (n) => update(line, n))}
                    <button
                      className="shop-remove"
                      aria-label={t.remove + ' ' + name}
                      onClick={() => update(line, 0)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ) : (
                  <p>
                    {line.quantity} × {money(prices[line.id])}
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    )
  }

  function totals(items: Line[], fare: number) {
    return (
      <div className="shop-totals">
        <div className="shop-pair">
          <span>{t.subtotal}</span>
          {money(subtotal(items))}
        </div>
        <div className="shop-pair">
          <span>{t.delivery}</span>
          {fare ? money(fare) : t.free}
        </div>
        <div className="shop-pair shop-total">
          <strong>{t.total}</strong>
          <strong>{money(subtotal(items) + fare)} USD</strong>
        </div>
      </div>
    )
  }

  const history = (
    <button className="shop-link" onClick={() => open('history')}>
      <ReceiptText size={18} />
      {t.history}
    </button>
  )
  const keepShopping = (
    <button className="shop-link" onClick={shop}>
      {t.more}
      <ArrowRight size={17} />
    </button>
  )

  return (
    <section id="shop" className="wrap section" aria-labelledby="shop-heading">
      <div className="shop-intro">
        <div>
          <h2 id="shop-heading">{t.title}</h2>
          <p>{t.demo}</p>
        </div>
        <div className="shop-nav">
          {history}
          <button className="shop-bag" onClick={() => open('bag')}>
            <ShoppingBag size={18} />
            {t.bag} ({count})
          </button>
        </div>
      </div>
      <div className="shop-grid">
        {catalog.map((id) => (
          <button
            className="shop-card"
            key={id}
            aria-haspopup="dialog"
            onClick={() => {
              setItem({ id, size: id === 'tee' ? 'M' : '', quantity: 1 })
              open('item')
            }}
          >
            <span className="shop-photo">
              <img src={picture(id)} width={520} height={520} alt="" fetchPriority="low" />
              <span className="shop-plus">
                <Plus size={21} />
              </span>
            </span>
            <span className="shop-name">{t.products[id][0]}</span>
            <span className="shop-price">{money(prices[id])}</span>
          </button>
        ))}
      </div>

      <dialog
        className="shop-drawer"
        ref={dialog}
        aria-labelledby="shop-title"
        onCancel={(event) => {
          event.preventDefault()
          close()
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
      >
        <div className="shop-inner">
          <div className="shop-top">
            {(['checkout', 'order', 'history'] as View[]).includes(view) && (
              <button aria-label={t.back} onClick={() => setView(view === 'order' ? 'history' : 'bag')}>
                <ArrowLeft size={22} />
              </button>
            )}
            <h3 id="shop-title" ref={heading} tabIndex={-1}>
              {title}
              {view === 'bag' ? ' (' + count + ')' : ''}
            </h3>
            <button aria-label={t.close} onClick={close}>
              <X size={22} />
            </button>
          </div>
          <div className="shop-scroll" ref={scrollArea}>
            {offline && (
              <p className="shop-alert" role="alert">
                {t.unavailable}
              </p>
            )}
            {view === 'item' && (
              <>
                <img
                  className="shop-portrait"
                  alt={t.products[item.id][0]}
                  src={picture(item.id)}
                  width={482}
                  height={482}
                />
                <div className="shop-pair shop-item-title">
                  <h3>{t.products[item.id][0]}</h3>
                  <strong>{money(prices[item.id])}</strong>
                </div>
                <p>{t.products[item.id][1]}</p>
                {item.id === 'tee' && (
                  <fieldset className="shop-sizes">
                    <legend>{t.size}</legend>
                    {sizes.map((size) => (
                      <label key={size}>
                        <input
                          type="radio"
                          name="shirt-size"
                          checked={item.size === size}
                          onChange={() => setItem({ ...item, size, quantity: 1 })}
                        />
                        <span>{size}</span>
                      </label>
                    ))}
                  </fieldset>
                )}
                <div className="shop-pair shop-amount">
                  <strong>{t.quantity}</strong>
                  {stepper(t.quantity, quantity, remaining, (n) => setItem({ ...item, quantity: n }))}
                </div>
                {!remaining && <p className="shop-alert">{t.limit}</p>}
              </>
            )}

            {view === 'bag' &&
              (bag.length ? (
                <>
                  {lines(bag, true)}
                  <div className="shop-options">
                    {keepShopping}
                    {history}
                  </div>
                </>
              ) : (
                <div className="shop-empty">
                  <ShoppingBag size={46} strokeWidth={1.5} />
                  <h3>{t.empty}</h3>
                  <button className="shop-action" onClick={shop}>
                    {t.more}
                    <ArrowRight size={18} />
                  </button>
                  {history}
                </div>
              ))}

            {view === 'checkout' && (
              <>
                <p className="shop-note">{t.demo}</p>
                <fieldset className="shop-routes">
                  <legend>{t.route}</legend>
                  {t.routes.map((destination, i) => (
                    <label key={destination}>
                      <input
                        type="radio"
                        name="delivery"
                        checked={i === route}
                        onChange={() => setRoute(i)}
                      />
                      <span>{destination}</span>
                      <strong>{fares[i] ? money(fares[i]) : t.free}</strong>
                    </label>
                  ))}
                </fieldset>
                <strong>{t.summary}</strong>
                {lines(bag)}
              </>
            )}

            {view === 'history' && (
              <>
                {!offline && <p>{t.local}</p>}
                {orders.length ? (
                  orders.map((order) => (
                    <button
                      className="shop-row"
                      key={order.date}
                      onClick={() => {
                        setReceipt(order)
                        setView('order')
                      }}
                    >
                      <img src={picture(order.items[0].id)} alt="" width={58} height={58} />
                      <span>
                        <strong>{receiptId(order.date)}</strong>
                        <small>{stamp(order.date)}</small>
                      </span>
                      <strong>{money(subtotal(order.items) + fares[order.route])}</strong>
                      <ChevronRight size={18} />
                    </button>
                  ))
                ) : (
                  <div className="shop-empty">
                    <ReceiptText size={46} strokeWidth={1.5} />
                    <h3>{t.noOrders}</h3>
                    {keepShopping}
                  </div>
                )}
              </>
            )}

            {(view === 'complete' || view === 'order') && receipt && (
              <>
                <div className="shop-confirm">
                  {view === 'complete' && (
                    <>
                      <span>
                        <Check size={31} />
                      </span>
                      <h3>{t.complete}</h3>
                    </>
                  )}
                  <strong>{receiptId(receipt.date)}</strong>
                  <p>{stamp(receipt.date)}</p>
                </div>
                <p className="shop-note">{t.demo}</p>
                <div className="shop-location">
                  <MapPin size={19} />
                  {t.routes[receipt.route]}
                </div>
                {lines(receipt.items)}
                {totals(receipt.items, fares[receipt.route])}
              </>
            )}
          </div>
          {view === 'item' && (
            <div className="shop-bottom">
              <button className="shop-action" disabled={!quantity} onClick={add}>
                <ShoppingBag size={19} />
                {t.add} · {money(prices[item.id] * quantity)}
              </button>
              <p>{t.demo}</p>
            </div>
          )}
          {view === 'bag' && bag.length > 0 && (
            <div className="shop-bottom">
              <div className="shop-pair shop-total">
                <strong>{t.subtotal}</strong>
                <strong>{money(subtotal(bag))} USD</strong>
              </div>
              <button
                className="shop-action"
                onClick={() => {
                  setRoute(0)
                  setView('checkout')
                }}
              >
                {t.checkout}
                <ArrowRight size={19} />
              </button>
              <p>{t.demo}</p>
            </div>
          )}
          {view === 'checkout' && (
            <div className="shop-bottom">
              {totals(bag, fares[route])}
              <button className="shop-action" disabled={!bag.length} onClick={placeOrder}>
                {t.place}
                <ArrowRight size={19} />
              </button>
            </div>
          )}
          {(view === 'complete' || view === 'order') && (
            <div className="shop-bottom">
              <button className="shop-action" onClick={shop}>
                {t.more}
                <ArrowRight size={19} />
              </button>
              {history}
            </div>
          )}
        </div>
      </dialog>
    </section>
  )
}
