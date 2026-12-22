import { PageLayout } from '#/components/app-shell'
import { LiveAnnouncement } from '#/components/announcement'
import { Button } from '#/components/ui/button'

import { HomeCells } from './cells'
import './home.css'

export function HomePage() {
  return (
    <PageLayout>
      <div class="home-grid">
        <div class="home-intro">
          <LiveAnnouncement />
          <h1 class="home-title">Build your SaaS from components you own</h1>
          <p class="home-lede">
            Kitsaas gives you components and charts to copy into your Solid, React, Vue, Svelte or
            web components app and change however you like.
          </p>
          <div class="home-actions">
            <Button href="/components" variant="contrast" size="large">
              Browse components
            </Button>
            <Button href="/charts" variant="neutral" size="large">
              See charts
            </Button>
          </div>
        </div>
        <HomeCells />
      </div>
    </PageLayout>
  )
}
