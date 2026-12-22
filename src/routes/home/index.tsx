import { PageLayout } from '#/components/app-shell'
import { LiveAnnouncement } from '#/components/announcement'
import { Button } from '#/components/ui/button'
import { chartGroups } from '#/routes/charts/chart-page'
import { componentCatalog } from '#/routes/components/registry'

import { HomeStage } from './stage'
import './home.css'

const chartTypeCount = chartGroups.reduce((n, group) => n + group.kinds.length, 0)

export function HomePage() {
  return (
    <PageLayout>
      <div class="home-hero">
        <div class="home-canvas">
          <div class="home-intro">
            <LiveAnnouncement />
            <h1 class="home-title">Build your SaaS from components you own</h1>
            <p class="home-lede">
              Kitsaas is a set of {componentCatalog.length} components and {chartTypeCount} chart
              types that you copy into your Solid, React, Vue, Svelte or web components app and
              change however you like.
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
          <HomeStage />
        </div>
      </div>
    </PageLayout>
  )
}
