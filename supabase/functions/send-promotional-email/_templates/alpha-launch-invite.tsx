import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
  Button,
  Section,
  Hr,
} from 'https://esm.sh/@react-email/components@0.0.22'
import * as React from 'https://esm.sh/react@18.3.1'

interface AlphaLaunchInviteProps {
  recipientName: string
  inviteCode?: string
  eventDate: string
  rsvpLink: string
}

export const AlphaLaunchInvite = ({
  recipientName,
  inviteCode,
  eventDate,
  rsvpLink,
}: AlphaLaunchInviteProps) => (
  <Html>
    <Head />
    <Preview>🚀 You're Invited to the Find Your Mentor Alpha Launch!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={h1}>🚀 Alpha Launch Invitation</Heading>
          <Text style={headerText}>Find Your Mentor</Text>
        </Section>

        <Section style={content}>
          <Text style={greeting}>Dear {recipientName},</Text>
          
          <Text style={paragraph}>
            You've been selected for exclusive early access to Find Your Mentor! 
            We're thrilled to invite you to our Alpha Launch event.
          </Text>

          <Section style={eventDetails}>
            <Heading style={h2}>🎪 Alpha Launch Event</Heading>
            <Text style={detail}><strong>Date:</strong> {eventDate}</Text>
            <Text style={detail}><strong>Time:</strong> 8:00 PM EST</Text>
            <Text style={detail}><strong>Format:</strong> Virtual (Zoom)</Text>
            <Text style={detail}><strong>Duration:</strong> 90 minutes</Text>
          </Section>

          <Text style={paragraph}>
            <strong>What to expect:</strong>
          </Text>
          <Text style={bulletPoint}>⚡ Live platform demonstration</Text>
          <Text style={bulletPoint}>⚡ Meet our co-founders and featured mentors</Text>
          <Text style={bulletPoint}>⚡ Exclusive founding member benefits presentation</Text>
          <Text style={bulletPoint}>⚡ Q&A session with the team</Text>
          <Text style={bulletPoint}>⚡ Network with other founding members</Text>

          {inviteCode && (
            <Section style={codeSection}>
              <Text style={codeLabel}>Your Exclusive Invite Code:</Text>
              <Text style={inviteCodeStyle}>{inviteCode}</Text>
            </Section>
          )}

          <Section style={ctaSection}>
            <Button style={ctaButton} href={rsvpLink}>
              Confirm Your Attendance
            </Button>
          </Section>

          <Text style={paragraph}>
            This is a limited event with only 100 spots available. Your invitation 
            guarantees your spot, but please RSVP as soon as possible.
          </Text>

          <Hr style={divider} />

          <Text style={exclusiveText}>
            🌟 <strong>Founding Member Benefits:</strong>
          </Text>
          <Text style={benefitText}>• Lifetime platform access ($2,997 value - introductory $1,497)</Text>
          <Text style={benefitText}>• VIP Inner Circle status</Text>
          <Text style={benefitText}>• Public founding member recognition</Text>
          <Text style={benefitText}>• Priority mentor matching</Text>
          <Text style={benefitText}>• Exclusive events and mastermind access</Text>
        </Section>

        <Section style={footer}>
          <Text style={footerText}>
            Questions? Reply to this email or contact us at{' '}
            <Link href="mailto:founders@findyourmentor.com" style={link}>
              founders@findyourmentor.com
            </Link>
          </Text>
          <Text style={footerText}>
            Find Your Mentor Team<br />
            Building the future of mentorship
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export default AlphaLaunchInvite

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
}

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
}

const header = {
  padding: '32px 24px',
  backgroundColor: '#1e3a8a',
  textAlign: 'center' as const,
}

const h1 = {
  color: '#ffffff',
  fontSize: '32px',
  fontWeight: '700',
  margin: '0 0 8px',
  textAlign: 'center' as const,
}

const headerText = {
  color: '#f59e0b',
  fontSize: '18px',
  fontWeight: '600',
  margin: '0',
  textAlign: 'center' as const,
}

const content = {
  padding: '0 24px',
}

const greeting = {
  color: '#1f2937',
  fontSize: '18px',
  fontWeight: '600',
  margin: '32px 0 24px',
}

const h2 = {
  color: '#1e3a8a',
  fontSize: '24px',
  fontWeight: '700',
  margin: '32px 0 16px',
}

const paragraph = {
  color: '#374151',
  fontSize: '16px',
  lineHeight: '1.6',
  margin: '16px 0',
}

const eventDetails = {
  backgroundColor: '#f3f4f6',
  padding: '24px',
  borderRadius: '8px',
  margin: '24px 0',
}

const detail = {
  color: '#1f2937',
  fontSize: '16px',
  margin: '8px 0',
  lineHeight: '1.5',
}

const bulletPoint = {
  color: '#374151',
  fontSize: '16px',
  margin: '8px 0',
  lineHeight: '1.5',
}

const codeSection = {
  backgroundColor: '#fef3c7',
  padding: '20px',
  borderRadius: '8px',
  margin: '24px 0',
  textAlign: 'center' as const,
  border: '2px solid #f59e0b',
}

const codeLabel = {
  color: '#92400e',
  fontSize: '14px',
  fontWeight: '600',
  margin: '0 0 8px',
}

const inviteCodeStyle = {
  color: '#92400e',
  fontSize: '24px',
  fontWeight: '700',
  fontFamily: 'monospace',
  letterSpacing: '2px',
  margin: '0',
}

const ctaSection = {
  textAlign: 'center' as const,
  margin: '32px 0',
}

const ctaButton = {
  backgroundColor: '#f59e0b',
  borderRadius: '8px',
  color: '#ffffff',
  fontSize: '18px',
  fontWeight: '700',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '16px 32px',
  margin: '0',
}

const divider = {
  borderColor: '#e5e7eb',
  margin: '32px 0',
}

const exclusiveText = {
  color: '#1e3a8a',
  fontSize: '18px',
  fontWeight: '700',
  margin: '24px 0 16px',
}

const benefitText = {
  color: '#374151',
  fontSize: '16px',
  margin: '6px 0',
  paddingLeft: '16px',
}

const footer = {
  borderTop: '1px solid #e5e7eb',
  padding: '32px 24px 0',
  textAlign: 'center' as const,
}

const footerText = {
  color: '#6b7280',
  fontSize: '14px',
  lineHeight: '1.5',
  margin: '8px 0',
}

const link = {
  color: '#1e3a8a',
  textDecoration: 'underline',
}